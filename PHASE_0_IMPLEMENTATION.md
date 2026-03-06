# Phase 0: Foundation & Planning - Detailed Implementation Guide

## Overview

Phase 0 is the foundation for everything that follows. This phase focuses on planning, schema design, and setting up the project structure. **Do not skip this phase** - it will save you significant time later.

---

## Week 1: Project Structure & Schema Design

### Day 1-2: Project Reorganization

#### Task 1.1: Update Project Branding

**Files to Update:**
- `backend/app/core/config.py` - Change `PROJECT_NAME` to "AI Lead-Assistant Platform"
- `README.md` - Update with new project description
- `frontend/src/app/layout.tsx` - Update title and metadata

**Action:**
```bash
# Update config
# In backend/app/core/config.py, change:
PROJECT_NAME: str = "AI Lead-Assistant Platform"
VERSION: str = "0.1.0"  # Reset version for new project
```

#### Task 1.2: Create New Directory Structure

```bash
# Backend structure
mkdir -p backend/app/models/crm
mkdir -p backend/app/models/analytics
mkdir -p backend/app/schemas/crm
mkdir -p backend/app/schemas/analytics
mkdir -p backend/app/api/api_v1/crm
mkdir -p backend/app/api/api_v1/analytics
mkdir -p backend/app/services/sync
mkdir -p backend/app/services/normalization
mkdir -p backend/app/services/ai
mkdir -p backend/app/services/analytics
mkdir -p backend/app/services/automation
mkdir -p backend/app/integrations/crm
mkdir -p backend/app/config/vertical_configs
mkdir -p backend/app/jobs  # For background jobs

# Frontend structure
mkdir -p frontend/src/app/dashboard/pipeline
mkdir -p frontend/src/app/dashboard/leads
mkdir -p frontend/src/app/dashboard/analytics
mkdir -p frontend/src/app/dashboard/settings
mkdir -p frontend/src/components/crm
mkdir -p frontend/src/components/analytics
mkdir -p frontend/src/components/embedded-panel
```

#### Task 1.3: Create __init__.py Files

Create empty `__init__.py` files in all new Python directories to make them packages.

---

### Day 3-4: Database Schema Design

#### Task 2.1: Design Multi-Tenant Schema

**Create: `backend/app/models/organization.py`**

```python
from sqlalchemy import Column, Integer, String, Boolean, Text, JSON
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin

class Organization(Base, TimestampMixin):
    __tablename__ = "organizations"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    domain = Column(String(255), unique=True, index=True, nullable=True)
    is_active = Column(Boolean, default=True)
    
    # Vertical configuration
    vertical_type = Column(String(50), nullable=False)  # 'lending', 'home_services', 'insurance'
    vertical_config = Column(JSON)  # Store full vertical config JSON
    
    # CRM Integration settings
    crm_integrations = relationship("CRMIntegration", back_populates="organization")
    users = relationship("UserOrganization", back_populates="organization")
    
    # Relationships
    contacts = relationship("Contact", back_populates="organization")
    opportunities = relationship("Opportunity", back_populates="organization")
```

**Update: `backend/app/models/user.py`**

Add many-to-many relationship with organizations:

```python
# Add to User model
user_organizations = relationship("UserOrganization", back_populates="user")
```

**Create: `backend/app/models/user_organization.py`**

```python
from sqlalchemy import Column, Integer, String, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.models.base import Base

class UserOrganization(Base):
    __tablename__ = "user_organizations"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False)
    role = Column(String(50), nullable=False)  # 'admin', 'manager', 'lo', 'caller'
    is_active = Column(Boolean, default=True)
    
    # Relationships
    user = relationship("User", back_populates="user_organizations")
    organization = relationship("Organization", back_populates="users")
    
    __table_args__ = (
        # Ensure one role per user per organization
        sa.UniqueConstraint('user_id', 'organization_id', name='uq_user_org'),
    )
```

#### Task 2.2: Design CRM Core Models

**Create: `backend/app/models/crm/__init__.py`**

```python
from .contact import Contact
from .opportunity import Opportunity
from .activity import Activity
from .task import Task
from .pipeline_stage import PipelineStage
from .raw_crm_data import RawCRMData

__all__ = [
    "Contact",
    "Opportunity",
    "Activity",
    "Task",
    "PipelineStage",
    "RawCRMData",
]
```

**Create: `backend/app/models/crm/contact.py`**

```python
from sqlalchemy import Column, Integer, String, ForeignKey, JSON, DateTime, Index
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin

class Contact(Base, TimestampMixin):
    __tablename__ = "contacts"
    
    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    
    # Normalized contact fields
    first_name = Column(String(255))
    last_name = Column(String(255))
    full_name = Column(String(500))  # Computed or stored
    email = Column(String(255), index=True)
    phone = Column(String(50), index=True)
    phone_normalized = Column(String(50), index=True)  # E.164 format
    
    # Address (normalized)
    street_address = Column(String(500))
    city = Column(String(100))
    state = Column(String(50))
    zip_code = Column(String(20))
    country = Column(String(50), default="US")
    
    # CRM source tracking
    crm_id = Column(String(255), index=True)  # Original CRM contact ID
    crm_source = Column(String(50), nullable=False)  # 'gohighlevel', 'hubspot', etc.
    crm_location_id = Column(String(255))  # For GHL multi-location
    
    # AI scores (updated by background jobs)
    intent_score = Column(String(20))  # 'high', 'medium', 'low', null
    intent_score_updated_at = Column(DateTime)
    health_score = Column(Integer)  # 0-100
    health_score_updated_at = Column(DateTime)
    
    # Status
    status = Column(String(50))  # 'active', 'inactive', 'do_not_contact'
    last_activity_at = Column(DateTime, index=True)
    last_contacted_at = Column(DateTime)
    
    # Raw data (for audit/debugging)
    raw_data = Column(JSON)  # Store original CRM response
    
    # Relationships
    organization = relationship("Organization", back_populates="contacts")
    opportunities = relationship("Opportunity", back_populates="contact", cascade="all, delete-orphan")
    activities = relationship("Activity", back_populates="contact", cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="contact", cascade="all, delete-orphan")
    
    # Indexes for common queries
    __table_args__ = (
        Index('idx_org_email', 'organization_id', 'email'),
        Index('idx_org_phone', 'organization_id', 'phone_normalized'),
        Index('idx_org_intent', 'organization_id', 'intent_score'),
        Index('idx_org_last_activity', 'organization_id', 'last_activity_at'),
    )
```

**Create: `backend/app/models/crm/opportunity.py`**

```python
from sqlalchemy import Column, Integer, String, ForeignKey, Numeric, DateTime, JSON, Index
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin

class Opportunity(Base, TimestampMixin):
    __tablename__ = "opportunities"
    
    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    contact_id = Column(Integer, ForeignKey("contacts.id"), nullable=False, index=True)
    
    # Normalized opportunity fields
    name = Column(String(500))  # Deal name
    offering_type = Column(String(100))  # Mapped from vertical config
    value = Column(Numeric(15, 2))  # Deal value
    value_bucket = Column(String(50))  # 'small', 'medium', 'large'
    currency = Column(String(10), default="USD")
    
    # Pipeline
    stage_id = Column(Integer, ForeignKey("pipeline_stages.id"), nullable=False, index=True)
    probability = Column(Integer)  # 0-100
    
    # Dates
    expected_close_date = Column(DateTime)
    actual_close_date = Column(DateTime)
    
    # Assignment
    assigned_to_user_id = Column(Integer, ForeignKey("users.id"), index=True)
    
    # CRM source tracking
    crm_id = Column(String(255), index=True)
    crm_source = Column(String(50), nullable=False)
    
    # Status
    status = Column(String(50), default="open")  # 'open', 'won', 'lost', 'abandoned'
    
    # Raw data
    raw_data = Column(JSON)
    
    # Relationships
    organization = relationship("Organization", back_populates="opportunities")
    contact = relationship("Contact", back_populates="opportunities")
    stage = relationship("PipelineStage", back_populates="opportunities")
    assigned_to = relationship("User", foreign_keys=[assigned_to_user_id])
    activities = relationship("Activity", back_populates="opportunity")
    
    __table_args__ = (
        Index('idx_org_stage', 'organization_id', 'stage_id'),
        Index('idx_org_status', 'organization_id', 'status'),
        Index('idx_assigned_user', 'assigned_to_user_id'),
    )
```

**Create: `backend/app/models/crm/activity.py`**

```python
from sqlalchemy import Column, Integer, String, ForeignKey, Text, DateTime, JSON, Index
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin

class Activity(Base, TimestampMixin):
    __tablename__ = "activities"
    
    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    contact_id = Column(Integer, ForeignKey("contacts.id"), nullable=False, index=True)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id"), nullable=True, index=True)
    
    # Activity type
    activity_type = Column(String(50), nullable=False)  # 'call', 'sms', 'email', 'note', 'meeting'
    direction = Column(String(20))  # 'inbound', 'outbound' (for calls/SMS)
    
    # Content
    subject = Column(String(500))  # For emails
    content = Column(Text)  # Message body, note content, etc.
    
    # Call-specific
    call_duration = Column(Integer)  # Seconds
    call_recording_url = Column(String(1000))
    call_transcript = Column(Text)  # AI-generated transcript
    
    # Email-specific
    email_from = Column(String(255))
    email_to = Column(String(255))
    email_cc = Column(String(1000))
    email_bcc = Column(String(1000))
    
    # SMS-specific
    sms_from = Column(String(50))
    sms_to = Column(String(50))
    
    # Metadata
    occurred_at = Column(DateTime, nullable=False, index=True)
    created_by_user_id = Column(Integer, ForeignKey("users.id"))
    
    # AI processing
    ai_summary = Column(Text)  # LLM-generated summary
    ai_summary_updated_at = Column(DateTime)
    sentiment = Column(String(20))  # 'positive', 'neutral', 'negative'
    
    # CRM source
    crm_id = Column(String(255), index=True)
    crm_source = Column(String(50), nullable=False)
    
    # Raw data
    raw_data = Column(JSON)
    
    # Relationships
    organization = relationship("Organization")
    contact = relationship("Contact", back_populates="activities")
    opportunity = relationship("Opportunity", back_populates="activities")
    created_by = relationship("User", foreign_keys=[created_by_user_id])
    
    __table_args__ = (
        Index('idx_contact_type', 'contact_id', 'activity_type'),
        Index('idx_org_occurred', 'organization_id', 'occurred_at'),
    )
```

**Create: `backend/app/models/crm/task.py`**

```python
from sqlalchemy import Column, Integer, String, ForeignKey, Text, DateTime, Boolean, Index
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin

class Task(Base, TimestampMixin):
    __tablename__ = "tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    contact_id = Column(Integer, ForeignKey("contacts.id"), nullable=True, index=True)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id"), nullable=True, index=True)
    
    # Task details
    title = Column(String(500), nullable=False)
    description = Column(Text)
    task_type = Column(String(50))  # 'follow_up', 'call', 'email', 'meeting', 'other'
    priority = Column(String(20), default="medium")  # 'low', 'medium', 'high', 'urgent'
    
    # Assignment
    assigned_to_user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_by_user_id = Column(Integer, ForeignKey("users.id"))
    
    # Dates
    due_date = Column(DateTime, index=True)
    completed_at = Column(DateTime)
    is_completed = Column(Boolean, default=False, index=True)
    
    # Automation
    is_auto_created = Column(Boolean, default=False)  # Created by AI/automation
    auto_created_reason = Column(String(500))  # Why it was auto-created
    
    # CRM sync
    crm_id = Column(String(255), index=True)
    crm_source = Column(String(50))
    
    # Relationships
    organization = relationship("Organization")
    contact = relationship("Contact", back_populates="tasks")
    opportunity = relationship("Opportunity")
    assigned_to = relationship("User", foreign_keys=[assigned_to_user_id])
    created_by = relationship("User", foreign_keys=[created_by_user_id])
    
    __table_args__ = (
        Index('idx_org_due_date', 'organization_id', 'due_date'),
        Index('idx_assigned_due', 'assigned_to_user_id', 'due_date', 'is_completed'),
    )
```

**Create: `backend/app/models/crm/pipeline_stage.py`**

```python
from sqlalchemy import Column, Integer, String, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin

class PipelineStage(Base, TimestampMixin):
    __tablename__ = "pipeline_stages"
    
    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    
    # Stage details
    name = Column(String(255), nullable=False)  # Canonical stage name
    display_name = Column(String(255))
    order = Column(Integer, nullable=False)  # Order in pipeline
    is_active = Column(Boolean, default=True)
    
    # Stage type
    stage_type = Column(String(50))  # 'open', 'won', 'lost' (for analytics)
    
    # Default probability (can be overridden per opportunity)
    default_probability = Column(Integer, default=0)  # 0-100
    
    # Relationships
    organization = relationship("Organization")
    opportunities = relationship("Opportunity", back_populates="stage")
    
    __table_args__ = (
        sa.UniqueConstraint('organization_id', 'name', name='uq_org_stage_name'),
        sa.UniqueConstraint('organization_id', 'order', name='uq_org_stage_order'),
    )
```

**Create: `backend/app/models/crm/raw_crm_data.py`**

```python
from sqlalchemy import Column, Integer, String, ForeignKey, Text, DateTime, JSON, Index
from app.models.base import Base, TimestampMixin

class RawCRMData(Base, TimestampMixin):
    __tablename__ = "raw_crm_data"
    
    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    
    # Entity tracking
    entity_type = Column(String(50), nullable=False)  # 'contact', 'opportunity', 'activity'
    entity_id = Column(Integer)  # ID of normalized entity (contact.id, opportunity.id, etc.)
    crm_entity_id = Column(String(255), index=True)  # Original CRM ID
    
    # Source
    crm_source = Column(String(50), nullable=False)
    sync_job_id = Column(String(255))  # Track which sync job created this
    
    # Raw data
    raw_data = Column(JSON, nullable=False)  # Full original CRM response
    
    # Metadata
    synced_at = Column(DateTime, nullable=False, index=True)
    
    __table_args__ = (
        Index('idx_entity_lookup', 'entity_type', 'entity_id'),
        Index('idx_crm_entity', 'crm_source', 'crm_entity_id'),
    )
```

**Create: `backend/app/models/crm/integration.py`**

```python
from sqlalchemy import Column, Integer, String, ForeignKey, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin

class CRMIntegration(Base, TimestampMixin):
    __tablename__ = "crm_integrations"
    
    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    
    # Integration details
    crm_type = Column(String(50), nullable=False)  # 'gohighlevel', 'hubspot', etc.
    name = Column(String(255))  # User-friendly name
    is_active = Column(Boolean, default=True)
    
    # Credentials (encrypted in production)
    api_key = Column(Text)  # Encrypted
    api_secret = Column(Text)  # Encrypted
    access_token = Column(Text)  # Encrypted
    refresh_token = Column(Text)  # Encrypted
    additional_config = Column(JSON)  # Store location_id, account_id, etc.
    
    # Sync settings
    sync_enabled = Column(Boolean, default=True)
    sync_frequency_minutes = Column(Integer, default=15)  # How often to sync
    last_sync_at = Column(DateTime)
    last_sync_status = Column(String(50))  # 'success', 'failed', 'partial'
    last_sync_error = Column(Text)
    
    # Webhook settings
    webhook_enabled = Column(Boolean, default=False)
    webhook_url = Column(String(1000))  # Our webhook endpoint
    webhook_secret = Column(String(255))  # For webhook verification
    
    # Relationships
    organization = relationship("Organization", back_populates="crm_integrations")
```

---

### Day 5: Create Database Migrations

#### Task 3.1: Generate Initial Migration

```bash
cd backend
alembic revision --autogenerate -m "Add CRM models and multi-tenant support"
```

**Review the generated migration** - make sure it looks correct.

#### Task 3.2: Test Migration

```bash
# Create a test database or use existing
alembic upgrade head

# Verify tables were created
# Connect to MySQL and check:
# SHOW TABLES;
# DESCRIBE organizations;
# DESCRIBE contacts;
# etc.
```

---

### Week 2: Vertical Configuration & Planning

#### Day 1-2: Create Vertical Configuration System

**Create: `backend/app/config/vertical_configs/lending.json`**

```json
{
  "vertical_type": "lending",
  "display_name": "Mortgage Lending",
  "offering_types": [
    {
      "id": "mortgage_refinance",
      "label": "Mortgage Refinance",
      "description": "Refinancing an existing mortgage"
    },
    {
      "id": "home_purchase",
      "label": "Home Purchase",
      "description": "New home purchase mortgage"
    },
    {
      "id": "cash_out_refinance",
      "label": "Cash-Out Refinance",
      "description": "Refinance with cash out"
    },
    {
      "id": "debt_consolidation",
      "label": "Debt Consolidation",
      "description": "Consolidating debt through refinance"
    }
  ],
  "value_buckets": [
    {
      "id": "small",
      "label": "Small (< $100k)",
      "min": 0,
      "max": 100000
    },
    {
      "id": "medium",
      "label": "Medium ($100k - $500k)",
      "min": 100000,
      "max": 500000
    },
    {
      "id": "large",
      "label": "Large (> $500k)",
      "min": 500000,
      "max": null
    }
  ],
  "canonical_stages": [
    {
      "id": "new_lead",
      "label": "New Lead",
      "order": 1,
      "type": "open",
      "default_probability": 10
    },
    {
      "id": "contacted",
      "label": "Contacted",
      "order": 2,
      "type": "open",
      "default_probability": 25
    },
    {
      "id": "qualified",
      "label": "Qualified",
      "order": 3,
      "type": "open",
      "default_probability": 50
    },
    {
      "id": "application_submitted",
      "label": "Application Submitted",
      "order": 4,
      "type": "open",
      "default_probability": 75
    },
    {
      "id": "underwriting",
      "label": "Underwriting",
      "order": 5,
      "type": "open",
      "default_probability": 85
    },
    {
      "id": "approved",
      "label": "Approved",
      "order": 6,
      "type": "won",
      "default_probability": 95
    },
    {
      "id": "closed_won",
      "label": "Closed Won",
      "order": 7,
      "type": "won",
      "default_probability": 100
    },
    {
      "id": "closed_lost",
      "label": "Closed Lost",
      "order": 8,
      "type": "lost",
      "default_probability": 0
    }
  ],
  "field_mappings": {
    "gohighlevel": {
      "contact": {
        "first_name": "firstName",
        "last_name": "lastName",
        "email": "email",
        "phone": "phone",
        "address": "address1",
        "city": "city",
        "state": "state",
        "zip": "postalCode"
      },
      "opportunity": {
        "name": "name",
        "value": "monetaryValue",
        "stage": "pipelineStageId",
        "custom_fields": {
          "loan_type": "Custom Field: Loan Type",
          "loan_amount": "Custom Field: Loan Amount",
          "credit_score": "Custom Field: Credit Score"
        }
      }
    }
  },
  "intent_indicators": {
    "high": [
      "pre-approved",
      "ready to apply",
      "urgent",
      "closing date",
      "rate lock"
    ],
    "medium": [
      "interested",
      "shopping",
      "comparing rates",
      "considering"
    ],
    "low": [
      "just browsing",
      "not ready",
      "maybe later"
    ]
  }
}
```

**Create: `backend/app/config/vertical_configs/home_services.json`**

Similar structure but for home services (HVAC, plumbing, roofing, etc.)

#### Day 3-4: Create Configuration Loader

**Create: `backend/app/services/config/vertical_config_loader.py`**

```python
import json
from pathlib import Path
from typing import Dict, Any, Optional

class VerticalConfigLoader:
    """Loads and manages vertical configuration files"""
    
    CONFIG_DIR = Path(__file__).parent.parent.parent / "config" / "vertical_configs"
    
    @classmethod
    def load_config(cls, vertical_type: str) -> Dict[str, Any]:
        """Load vertical configuration by type"""
        config_path = cls.CONFIG_DIR / f"{vertical_type}.json"
        
        if not config_path.exists():
            raise ValueError(f"Vertical config not found: {vertical_type}")
        
        with open(config_path, 'r') as f:
            return json.load(f)
    
    @classmethod
    def get_offering_types(cls, vertical_type: str) -> list:
        """Get offering types for a vertical"""
        config = cls.load_config(vertical_type)
        return config.get("offering_types", [])
    
    @classmethod
    def get_value_buckets(cls, vertical_type: str) -> list:
        """Get value buckets for a vertical"""
        config = cls.load_config(vertical_type)
        return config.get("value_buckets", [])
    
    @classmethod
    def get_canonical_stages(cls, vertical_type: str) -> list:
        """Get canonical stages for a vertical"""
        config = cls.load_config(vertical_type)
        return config.get("canonical_stages", [])
    
    @classmethod
    def get_field_mappings(cls, vertical_type: str, crm_source: str) -> Dict[str, Any]:
        """Get field mappings for a vertical and CRM"""
        config = cls.load_config(vertical_type)
        mappings = config.get("field_mappings", {})
        return mappings.get(crm_source, {})
```

#### Day 5: Documentation & Review

1. **Document the schema** - Create ER diagrams (use dbdiagram.io or similar)
2. **Review with team** - Ensure schema meets requirements
3. **Update roadmap** - Mark Phase 0 as complete, move to Phase 1

---

## Deliverables Checklist

- [ ] Project structure reorganized
- [ ] All new directories created
- [ ] Multi-tenant models created (Organization, UserOrganization)
- [ ] CRM core models created (Contact, Opportunity, Activity, Task, PipelineStage, RawCRMData, CRMIntegration)
- [ ] Database migrations created and tested
- [ ] Vertical configuration files created (at least 2: lending, home_services)
- [ ] Vertical config loader service created
- [ ] Schema documentation created
- [ ] Team review completed

---

## Next Steps

Once Phase 0 is complete, proceed to **Phase 1: Core Data Models & Multi-Tenant Foundation** where you'll:
1. Implement the models in the database
2. Create basic CRUD APIs
3. Set up multi-tenant authentication
4. Build admin UI for organizations

---

## Notes

- **Don't rush Phase 0** - A solid foundation saves time later
- **Test migrations** on a development database first
- **Keep existing RAG features** - We're extending, not replacing
- **Document as you go** - Future you will thank you


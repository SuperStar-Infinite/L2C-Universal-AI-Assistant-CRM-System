# 🚀 Quick Start Guide - AI Lead-Assistant Platform

## Overview

This guide helps you get started with transforming the RAG Web UI codebase into your AI Lead-Assistant Platform. Follow these steps to begin implementation.

---

## Prerequisites

- ✅ Current codebase is running (docker-compose up works)
- ✅ You have access to a GoHighLevel account (or test account) for integration
- ✅ Development environment set up (Python 3.9+, Node.js 18+)
- ✅ Database access (MySQL)

---

## Step 1: Understand Current Architecture

### Key Files to Review

1. **Backend Models** - `backend/app/models/`
   - `user.py` - User model (will extend for multi-tenant)
   - `knowledge.py` - Document/knowledge base models (keep for RAG)
   - `chat.py` - Chat/message models (adapt for CRM context)

2. **Backend Services** - `backend/app/services/`
   - `document_processor.py` - Document processing (adapt for CRM data)
   - `chat_service.py` - RAG chat (enhance for CRM queries)
   - `vector_store/` - Vector DB integration (reuse for CRM embeddings)

3. **API Structure** - `backend/app/api/api_v1/`
   - Current: `auth.py`, `chat.py`, `knowledge_base.py`
   - Will add: `crm/`, `analytics.py`, `integrations.py`

4. **Frontend** - `frontend/src/app/dashboard/`
   - Current: knowledge base and chat UIs
   - Will add: pipeline, leads, analytics views

---

## Step 2: Set Up Development Branch

```bash
# Create a new branch for the transformation
git checkout -b feature/ai-lead-assistant-platform

# Create new directory structure
mkdir -p backend/app/models/crm
mkdir -p backend/app/services/sync
mkdir -p backend/app/services/normalization
mkdir -p backend/app/services/ai
mkdir -p backend/app/services/analytics
mkdir -p backend/app/services/automation
mkdir -p backend/app/integrations/crm
mkdir -p backend/app/api/api_v1/crm
```

---

## Step 3: Start with Phase 0 - Database Schema Design

### 3.1 Create New Models

Start by creating the core CRM models. Here's a template to begin:

**File: `backend/app/models/organization.py`**
```python
from sqlalchemy import Column, Integer, String, Boolean
from app.models.base import Base, TimestampMixin

class Organization(Base, TimestampMixin):
    __tablename__ = "organizations"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    domain = Column(String(255), unique=True, index=True)
    is_active = Column(Boolean, default=True)
    # Add vertical config reference
    vertical_type = Column(String(50))  # 'lending', 'home_services', 'insurance'
```

**File: `backend/app/models/crm/contact.py`**
```python
from sqlalchemy import Column, Integer, String, ForeignKey, JSON, DateTime
from app.models.base import Base, TimestampMixin

class Contact(Base, TimestampMixin):
    __tablename__ = "contacts"
    
    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"), nullable=False)
    
    # Normalized fields
    first_name = Column(String(255))
    last_name = Column(String(255))
    email = Column(String(255), index=True)
    phone = Column(String(50), index=True)
    
    # CRM source tracking
    crm_id = Column(String(255))  # Original CRM contact ID
    crm_source = Column(String(50))  # 'gohighlevel', 'hubspot', etc.
    
    # AI scores
    intent_score = Column(String(20))  # 'high', 'medium', 'low'
    health_score = Column(Integer)  # 0-100
    
    # Raw data (for audit)
    raw_data = Column(JSON)
    
    # Relationships
    opportunities = relationship("Opportunity", back_populates="contact")
    activities = relationship("Activity", back_populates="contact")
```

### 3.2 Create Migration

```bash
cd backend
alembic revision --autogenerate -m "Add CRM models and multi-tenant support"
alembic upgrade head
```

---

## Step 4: Set Up Vertical Configuration

Create a configuration system for different verticals:

**File: `backend/app/config/vertical_configs/lending.json`**
```json
{
  "vertical_type": "lending",
  "offering_types": [
    "mortgage_refinance",
    "home_purchase",
    "cash_out_refinance",
    "debt_consolidation"
  ],
  "value_buckets": [
    {"min": 0, "max": 100000, "label": "Small"},
    {"min": 100000, "max": 500000, "label": "Medium"},
    {"min": 500000, "max": null, "label": "Large"}
  ],
  "canonical_stages": [
    "new_lead",
    "contacted",
    "qualified",
    "application_submitted",
    "underwriting",
    "approved",
    "closed_won",
    "closed_lost"
  ],
  "field_mappings": {
    "loan_type": {
      "gohighlevel": "Custom Field: Loan Type",
      "canonical": "offering_type"
    },
    "loan_amount": {
      "gohighlevel": "Custom Field: Loan Amount",
      "canonical": "deal_value"
    }
  }
}
```

---

## Step 5: Create CRM Integration Base

**File: `backend/app/integrations/crm/base.py`**
```python
from abc import ABC, abstractmethod
from typing import List, Dict, Any
from datetime import datetime

class BaseCRMAdapter(ABC):
    """Abstract base class for CRM integrations"""
    
    @abstractmethod
    def authenticate(self, credentials: Dict[str, Any]) -> bool:
        """Authenticate with CRM"""
        pass
    
    @abstractmethod
    def get_contacts(self, since: datetime = None) -> List[Dict]:
        """Fetch contacts from CRM"""
        pass
    
    @abstractmethod
    def get_opportunities(self, since: datetime = None) -> List[Dict]:
        """Fetch opportunities/deals from CRM"""
        pass
    
    @abstractmethod
    def get_activities(self, contact_id: str, since: datetime = None) -> List[Dict]:
        """Fetch activities (calls, SMS, emails) for a contact"""
        pass
    
    @abstractmethod
    def create_task(self, contact_id: str, task_data: Dict) -> Dict:
        """Create a task in CRM"""
        pass
```

---

## Step 6: Test Your Setup

1. **Verify Database Connection**
   ```python
   # Test script: backend/test_db.py
   from app.db.session import SessionLocal
   from app.models.organization import Organization
   
   db = SessionLocal()
   org = Organization(name="Test Org", domain="test.com", vertical_type="lending")
   db.add(org)
   db.commit()
   print(f"Created organization: {org.id}")
   ```

2. **Run Existing Tests**
   ```bash
   # Make sure existing functionality still works
   docker-compose up -d
   # Test login, knowledge base creation, etc.
   ```

---

## Step 7: Begin Phase 1 Implementation

Once Phase 0 is complete, move to Phase 1:

1. **Implement Multi-Tenant User Model**
   - Add organization relationship to User
   - Update authentication to include organization context
   - Add role-based permissions

2. **Create CRM Model CRUD APIs**
   - Start with basic Contact API
   - Add Opportunity API
   - Add Activity API

3. **Build Admin UI for Organizations**
   - Organization creation/management
   - User assignment to organizations

---

## Development Workflow

### Daily Development Process

1. **Morning**: Review roadmap, pick a task from current phase
2. **Development**: 
   - Write code following existing patterns
   - Write tests as you go
   - Commit frequently with clear messages
3. **Testing**: Test locally with docker-compose
4. **Evening**: Review progress, update roadmap if needed

### Code Style

- Follow existing code patterns in the codebase
- Use type hints (Python) and TypeScript (frontend)
- Write docstrings for new functions/classes
- Keep functions small and focused

---

## Common Tasks

### Adding a New API Endpoint

1. Create schema in `backend/app/schemas/crm/`
2. Add route in `backend/app/api/api_v1/crm/`
3. Create service method in `backend/app/services/`
4. Add frontend API call in `frontend/src/lib/api.ts`
5. Create UI component in `frontend/src/components/`

### Adding a New Database Model

1. Create model in `backend/app/models/`
2. Create schema in `backend/app/schemas/`
3. Create Alembic migration: `alembic revision --autogenerate -m "Add X model"`
4. Run migration: `alembic upgrade head`
5. Update `__init__.py` to export new model

### Testing CRM Integration

1. Set up test GHL account (or use sandbox)
2. Create test contacts/opportunities in GHL
3. Run sync job manually
4. Verify data appears in normalized DB
5. Check for errors in logs

---

## Troubleshooting

### Database Connection Issues
```bash
# Check if MySQL is running
docker-compose ps db

# Check logs
docker-compose logs db

# Reset database (WARNING: deletes data)
docker-compose down -v
docker-compose up -d
```

### Migration Issues
```bash
# Check current migration version
alembic current

# Rollback last migration
alembic downgrade -1

# View migration history
alembic history
```

### Frontend Build Issues
```bash
cd frontend
rm -rf .next node_modules
pnpm install
pnpm dev
```

---

## Resources

- **GoHighLevel API Docs**: https://highlevel.stoplight.io/
- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **Next.js Docs**: https://nextjs.org/docs
- **SQLAlchemy Docs**: https://docs.sqlalchemy.org/

---

## Next Steps

1. ✅ Read the full `ROADMAP.md`
2. ✅ Set up development environment
3. ✅ Create Phase 0 database schema
4. ✅ Start implementing Phase 1
5. ✅ Join or create a project management board (Trello, Asana, etc.)

---

**Questions?** Review the roadmap or check the codebase for similar patterns.


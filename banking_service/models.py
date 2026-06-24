"""Data models for banking service."""
from dataclasses import dataclass
from decimal import Decimal


@dataclass
class Account:
    """Represents a simple in-memory account with an id and balance."""

    id: str
    balance: Decimal

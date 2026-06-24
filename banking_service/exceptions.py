"""Exceptions for banking service."""

class BankingError(Exception):
    """Base class for banking errors."""


class AccountNotFoundError(BankingError):
    """Raised when an account id is not found."""


class InsufficientFundsError(BankingError):
    """Raised when an account has insufficient funds for an operation."""


class InvalidAmountError(BankingError):
    """Raised when an amount provided is invalid (negative or zero where not allowed)."""

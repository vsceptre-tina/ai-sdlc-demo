"""Banking service implementation.

Simple in-memory banking operations suitable for unit testing.
"""
from decimal import Decimal, getcontext
from typing import Dict
import uuid

from .models import Account
from .exceptions import (
    AccountNotFoundError,
    InsufficientFundsError,
    InvalidAmountError,
)


class BankingService:
    """Provides basic account operations stored in-memory.

    All monetary values use Decimal for exactness.
    """

    def __init__(self) -> None:
        getcontext().prec = 28
        self._accounts: Dict[str, Account] = {}

    def create_account(self, initial_balance: Decimal = Decimal("0.00")) -> str:
        """Create an account and return its id.

        Raises InvalidAmountError for negative initial balances.
        """
        if initial_balance < Decimal("0"):
            raise InvalidAmountError("Initial balance cannot be negative")
        acc_id = str(uuid.uuid4())
        self._accounts[acc_id] = Account(id=acc_id, balance=initial_balance)
        return acc_id

    def _get_account(self, account_id: str) -> Account:
        try:
            return self._accounts[account_id]
        except KeyError:
            raise AccountNotFoundError(f"Account {account_id} not found")

    def get_balance(self, account_id: str) -> Decimal:
        """Return the balance for account_id."""
        return self._get_account(account_id).balance

    def deposit(self, account_id: str, amount: Decimal) -> Decimal:
        """Deposit amount into account and return new balance.

        Amount must be positive.
        """
        if amount <= Decimal("0"):
            raise InvalidAmountError("Deposit amount must be positive")
        account = self._get_account(account_id)
        account.balance += amount
        return account.balance

    def withdraw(self, account_id: str, amount: Decimal) -> Decimal:
        """Withdraw amount from account and return new balance.

        Raises InsufficientFundsError if balance is insufficient.
        """
        if amount <= Decimal("0"):
            raise InvalidAmountError("Withdrawal amount must be positive")
        account = self._get_account(account_id)
        if account.balance < amount:
            raise InsufficientFundsError("Insufficient funds")
        account.balance -= amount
        return account.balance

    def transfer(self, from_id: str, to_id: str, amount: Decimal) -> None:
        """Transfer amount from one account to another.

        Both accounts must exist; amount must be positive and from account
        must have sufficient funds.
        """
        if amount <= Decimal("0"):
            raise InvalidAmountError("Transfer amount must be positive")
        if from_id == to_id:
            raise InvalidAmountError("Cannot transfer to the same account")

        from_acc = self._get_account(from_id)
        to_acc = self._get_account(to_id)

        if from_acc.balance < amount:
            raise InsufficientFundsError("Insufficient funds for transfer")

        from_acc.balance -= amount
        to_acc.balance += amount

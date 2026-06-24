"""Unit tests for banking_service using unittest."""
import unittest
from decimal import Decimal

from banking_service.service import BankingService
from banking_service.exceptions import (
    AccountNotFoundError,
    InsufficientFundsError,
    InvalidAmountError,
)


class BankingServiceTest(unittest.TestCase):
    def setUp(self) -> None:
        self.svc = BankingService()
        self.a = self.svc.create_account(Decimal("100.00"))
        self.b = self.svc.create_account(Decimal("50.00"))

    def test_deposit(self) -> None:
        bal = self.svc.deposit(self.a, Decimal("25.50"))
        self.assertEqual(bal, Decimal("125.50"))

    def test_withdraw(self) -> None:
        bal = self.svc.withdraw(self.a, Decimal("40.00"))
        self.assertEqual(bal, Decimal("60.00"))

    def test_withdraw_insufficient(self) -> None:
        with self.assertRaises(InsufficientFundsError):
            self.svc.withdraw(self.b, Decimal("500.00"))

    def test_transfer(self) -> None:
        self.svc.transfer(self.a, self.b, Decimal("30.00"))
        self.assertEqual(self.svc.get_balance(self.a), Decimal("70.00"))
        self.assertEqual(self.svc.get_balance(self.b), Decimal("80.00"))

    def test_transfer_nonexistent(self) -> None:
        with self.assertRaises(AccountNotFoundError):
            self.svc.transfer(self.a, "nonexistent", Decimal("10.00"))

    def test_negative_deposit(self) -> None:
        with self.assertRaises(InvalidAmountError):
            self.svc.deposit(self.a, Decimal("-1.00"))

    def test_create_account_negative_initial(self) -> None:
        with self.assertRaises(InvalidAmountError):
            self.svc.create_account(Decimal("-10.00"))


if __name__ == "__main__":
    unittest.main()

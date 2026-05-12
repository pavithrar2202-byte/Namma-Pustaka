# Namma-Pustaka Security Specification

## Data Invariants
1. A user profile MUST have a role of either 'student' or 'teacher'.
2. A transaction MUST link a valid student and a valid book.
3. Only teachers can modify the book catalog.
4. Students cannot create transactions directly (must be issued by teacher or validated scanner logic).

## The Dirty Dozen (Test Cases)
1. Student attempts to delete a book. (DENIED)
2. Student attempts to update another student's points. (DENIED)
3. Unauthenticated user attempts to read transactions. (DENIED)
4. Teacher attempts to create a book without a title. (DENIED)
5. Student attempts to change their own role to 'teacher'. (DENIED)
6. Attacker attempts to inject 2MB string into book description. (DENIED)
7. Attacker attempts to read PII from a user profile they don't own. (DENIED)
8. Student attempts to issue a book to themselves without scanning. (DENIED)
9. Attacker attempts to spoof `updatedAt` with a future date. (DENIED)
10. Attacker attempts to delete the entire `transactions` collection. (DENIED)
11. User attempts to create a review for a non-existent book. (DENIED)
12. Attacker attempts to bypass `isValidId` with malicious junk characters. (DENIED)

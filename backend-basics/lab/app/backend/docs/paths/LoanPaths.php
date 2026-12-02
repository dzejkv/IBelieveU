<?php
// Week 6: the promise for the /loans routes.
use OpenApi\Attributes as OA;

class LoanPaths
{
    #[OA\Get(path: '/loans', tags: ['loans'], summary: 'Loans: every loan for a librarian, your own for a member', responses: [
        new OA\Response(response: 200, description: 'The loans', content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/Loan'))),
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
    ])]
    public function getLoans() {}

    #[OA\Post(path: '/loans', tags: ['loans'], summary: 'Borrow a book for 14 days (a member always borrows for themselves; member_id counts only for librarians)',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/LoanInput')),
        responses: [
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
            new OA\Response(response: 201, description: 'The new loan', content: new OA\JsonContent(ref: '#/components/schemas/Loan')),
            new OA\Response(response: 400, description: 'member_id or book_id is not a whole number of at least 1', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'No such member or book', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 409, description: 'The book is out, or the member already has 2 books', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ])]
    public function postLoans() {}

    #[OA\Put(path: '/loans/{id}/return', tags: ['loans'], summary: 'Return a book; the answer carries the late fee (your own loan, or any as a librarian)', parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, example: 4, schema: new OA\Schema(type: 'integer')),
    ], responses: [
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
        new OA\Response(ref: '#/components/responses/Forbidden', response: 403),
        new OA\Response(response: 200, description: 'The returned loan', content: new OA\JsonContent(ref: '#/components/schemas/ReturnedLoan')),
        new OA\Response(response: 404, description: 'No such loan', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        new OA\Response(response: 409, description: 'Already returned', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
    ])]
    public function putLoanReturn() {}
}

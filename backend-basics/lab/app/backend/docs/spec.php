<?php
// Week 6: the parts of the OpenAPI document that are not one endpoint: info, server and the reusable schemas.
// The attributes sit on an empty class; swagger-php reads them, PHP itself never runs anything here.
use OpenApi\Attributes as OA;

#[OA\Info(title: 'Shelfie API', version: '1.0', description: 'The made-up neighbourhood book-swap library of the Backend Basics course.')]
#[OA\Server(url: '/', description: 'The lab: http://127.0.0.1:8250')]
// Week 7: every operation needs a token unless it says security: [] (register, login). Swagger UI shows an Authorize button.
#[OA\SecurityScheme(securityScheme: 'bearerAuth', type: 'http', scheme: 'bearer', bearerFormat: 'JWT')]
#[OA\OpenApi(security: [['bearerAuth' => []]])]
#[OA\Response(response: 'Unauthorized', description: 'No token, a changed token or an expired one', content: new OA\JsonContent(ref: '#/components/schemas/Error'))]
#[OA\Response(response: 'Forbidden', description: 'Logged in, but not allowed (Week 8)', content: new OA\JsonContent(ref: '#/components/schemas/Error'))]
#[OA\Schema(schema: 'Book', required: ['id', 'title', 'author', 'year', 'on_loan'], properties: [
    new OA\Property(property: 'id', type: 'integer', example: 2),
    new OA\Property(property: 'title', type: 'string', example: 'The Hobbit'),
    new OA\Property(property: 'author', type: 'string', example: 'J. R. R. Tolkien'),
    new OA\Property(property: 'year', type: 'integer', example: 1937),
    new OA\Property(property: 'on_loan', type: 'integer', enum: [0, 1], example: 0),
])]
#[OA\Schema(schema: 'CatalogueEntry', required: ['book_id', 'title', 'found'], properties: [
    new OA\Property(property: 'book_id', type: 'integer', example: 1),
    new OA\Property(property: 'title', type: 'string', example: 'Dune'),
    new OA\Property(property: 'found', type: 'boolean', example: true, description: 'false when the catalogue has no entry; language and subjects are then missing'),
    new OA\Property(property: 'language', type: 'string', example: 'English'),
    new OA\Property(property: 'subjects', type: 'array', items: new OA\Items(type: 'string'), example: ['science fiction', 'ecology']),
])]
// What the client sends is not what it gets back: the server adds id and joined_on.
#[OA\Schema(schema: 'MemberInput', required: ['name', 'email'], properties: [
    new OA\Property(property: 'name', type: 'string', minLength: 2, maxLength: 80, example: 'Ana Perić'),
    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'ana@shelfie.test'),
])]
#[OA\Schema(schema: 'Member', allOf: [new OA\Schema(ref: '#/components/schemas/MemberInput')], properties: [
    new OA\Property(property: 'id', type: 'integer', example: 5),
    new OA\Property(property: 'joined_on', type: 'string', format: 'date', example: '2026-11-13'),
])]
#[OA\Schema(schema: 'LoanInput', required: ['member_id', 'book_id'], properties: [
    new OA\Property(property: 'member_id', type: 'integer', example: 2),
    new OA\Property(property: 'book_id', type: 'integer', example: 2),
])]
#[OA\Schema(schema: 'Loan', allOf: [new OA\Schema(ref: '#/components/schemas/LoanInput')], properties: [
    new OA\Property(property: 'id', type: 'integer', example: 5),
    new OA\Property(property: 'borrowed_on', type: 'string', format: 'date', example: '2026-11-13'),
    new OA\Property(property: 'due_on', type: 'string', format: 'date', example: '2026-11-27'),
    new OA\Property(property: 'returned_on', type: 'string', format: 'date', nullable: true, example: null),
    new OA\Property(property: 'member', type: 'string', example: 'Omar Kurtović'),
    new OA\Property(property: 'book', type: 'string', example: 'The Hobbit'),
])]
#[OA\Schema(schema: 'ReturnedLoan', allOf: [new OA\Schema(ref: '#/components/schemas/Loan')], properties: [
    new OA\Property(property: 'days_late', type: 'integer', example: 10),
    new OA\Property(property: 'late_fee', type: 'number', example: 2),
])]
#[OA\Schema(schema: 'Credentials', required: ['email', 'password'], properties: [
    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'lejla@shelfie.test'),
    new OA\Property(property: 'password', type: 'string', format: 'password', example: 'shelfie-lab-pass'),
])]
#[OA\Schema(schema: 'Registration', required: ['name', 'email', 'password'], properties: [
    new OA\Property(property: 'name', type: 'string', example: 'Ana Perić'),
    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'ana@shelfie.test'),
    new OA\Property(property: 'password', type: 'string', format: 'password', minLength: 8, maxLength: 72, example: 'ana-secret-1'),
])]
#[OA\Schema(schema: 'TokenMember', properties: [
    new OA\Property(property: 'id', type: 'integer', example: 1),
    new OA\Property(property: 'name', type: 'string', example: 'Lejla Hadžić'),
    new OA\Property(property: 'role', type: 'string', enum: ['member', 'librarian'], example: 'member'),
])]
#[OA\Schema(schema: 'Error', required: ['error'], properties: [
    new OA\Property(property: 'error', type: 'string', example: 'Book 99 not found'),
])]
class ShelfieSpec {}

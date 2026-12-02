<?php
// Week 6: the promise for every route in rest/routes/routes.php that starts with /books (and the API root).
// One empty method per endpoint; the route file says what the API does, this file what it promises.
use OpenApi\Attributes as OA;

class BookPaths
{
    #[OA\Get(path: '/', tags: ['api'], summary: 'Name of the API and its "today"', responses: [
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
        new OA\Response(response: 200, description: 'Always', content: new OA\JsonContent(example: ['app' => 'Shelfie API', 'today' => '2026-11-13'])),
    ])]
    public function root() {}

    #[OA\Get(path: '/books', tags: ['books'], summary: 'List books, or search them', parameters: [
        new OA\Parameter(name: 'available', in: 'query', description: '1 = only books on the shelf', schema: new OA\Schema(type: 'integer', enum: [1])),
        new OA\Parameter(name: 'q', in: 'query', description: 'Part of the title, 2 to 50 characters', schema: new OA\Schema(type: 'string', minLength: 2, maxLength: 50)),
    ], responses: [
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
        new OA\Response(response: 200, description: 'The books (maybe an empty list)', content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/Book'))),
        new OA\Response(response: 400, description: 'q is too short or too long', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
    ])]
    public function listBooks() {}

    #[OA\Get(path: '/books/{id}', tags: ['books'], summary: 'One book', parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, example: 2, schema: new OA\Schema(type: 'integer')),
    ], responses: [
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
        new OA\Response(response: 200, description: 'The book', content: new OA\JsonContent(ref: '#/components/schemas/Book')),
        new OA\Response(response: 404, description: 'No such book', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
    ])]
    public function getBook() {}

    #[OA\Get(path: '/books/{id}/catalogue', tags: ['books'], summary: 'What the shared catalogue knows about the book', parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, example: 1, schema: new OA\Schema(type: 'integer')),
    ], responses: [
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
        new OA\Response(response: 200, description: 'The entry, or found: false', content: new OA\JsonContent(ref: '#/components/schemas/CatalogueEntry')),
        new OA\Response(response: 404, description: 'No such book in Shelfie', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        new OA\Response(response: 503, description: 'The catalogue did not answer in time, or answered nonsense', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
    ])]
    public function getBookCatalogue() {}

    #[OA\Delete(path: '/books/{id}', tags: ['books'], summary: 'Remove a book that was never lent (librarians only)', parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, example: 6, schema: new OA\Schema(type: 'integer')),
    ], responses: [
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
        new OA\Response(ref: '#/components/responses/Forbidden', response: 403),
        new OA\Response(response: 200, description: 'Deleted', content: new OA\JsonContent(example: ['message' => 'Book deleted'])),
        new OA\Response(response: 404, description: 'No such book', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        new OA\Response(response: 409, description: 'On loan, or has loan history', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
    ])]
    public function deleteBook() {}
}

<?php
// Week 6: the promise for the /members routes.
use OpenApi\Attributes as OA;

class MemberPaths
{
    #[OA\Post(path: '/members', tags: ['members'], summary: 'Register a walk-in member at the desk (librarians only; no password, so no login)',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/MemberInput')),
        responses: [
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
        new OA\Response(ref: '#/components/responses/Forbidden', response: 403),
            new OA\Response(response: 201, description: 'The new member', content: new OA\JsonContent(ref: '#/components/schemas/Member')),
            new OA\Response(response: 400, description: 'Missing or invalid name or email', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 409, description: 'The email is already a member', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ])]
    public function postMembers() {}

    #[OA\Get(path: '/members/{id}/loans', tags: ['members'], summary: "A member's loans, oldest first (your own, or any as a librarian)", parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, example: 1, schema: new OA\Schema(type: 'integer')),
    ], responses: [
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
        new OA\Response(ref: '#/components/responses/Forbidden', response: 403),
        new OA\Response(response: 200, description: 'The loans (an empty list for a member without loans)', content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/Loan'))),
        new OA\Response(response: 404, description: 'No such member', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
    ])]
    public function getMemberLoans() {}
}

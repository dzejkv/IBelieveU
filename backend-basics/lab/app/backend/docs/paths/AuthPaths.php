<?php
// Week 7: the promise for rest/routes/AuthRoutes.php. security: [] marks the two public operations.
use OpenApi\Attributes as OA;

class AuthPaths
{
    #[OA\Post(path: '/auth/register', tags: ['auth'], summary: 'Create an account (always as a member, whatever the body says)', security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/Registration')),
        responses: [
            new OA\Response(response: 201, description: 'The new member (never the hash)', content: new OA\JsonContent(ref: '#/components/schemas/Member')),
            new OA\Response(response: 400, description: 'Missing name, invalid email, or a password outside 8 to 72 characters', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 409, description: 'The email is already a member', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ])]
    public function postRegister() {}

    #[OA\Post(path: '/auth/login', tags: ['auth'], summary: 'Log in and get a token valid for one hour', security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/Credentials')),
        responses: [
            new OA\Response(response: 200, description: 'The member and the token', content: new OA\JsonContent(properties: [
                new OA\Property(property: 'member', ref: '#/components/schemas/TokenMember'),
                new OA\Property(property: 'token', type: 'string', example: 'eyJ0eXAiOiJKV1Qi...'),
            ])),
            new OA\Response(response: 401, description: 'Invalid email or password (the same answer for both)', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ])]
    public function postLogin() {}

    #[OA\Get(path: '/auth/me', tags: ['auth'], summary: 'Who the token says you are', responses: [
        new OA\Response(response: 200, description: 'The member inside the token', content: new OA\JsonContent(ref: '#/components/schemas/TokenMember')),
        new OA\Response(ref: '#/components/responses/Unauthorized', response: 401),
    ])]
    public function getMe() {}
}

<?php
// A service reports a broken rule by throwing one of these. Each one already knows its HTTP status,
// so the routes never have to decide it (Week 5's error handler reads status()).
class HttpError extends RuntimeException
{
    protected int $status = 500;

    public function status(): int
    {
        return $this->status;
    }
}

class BadInput extends HttpError { protected int $status = 400; }   // the input itself is wrong
class NotFound extends HttpError { protected int $status = 404; }   // the thing does not exist
class Conflict extends HttpError { protected int $status = 409; }   // valid input, but the current state forbids it

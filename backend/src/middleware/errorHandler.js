import { ZodError } from "zod";


export function errorHandler(err, req, res, next) {
    if(err instanceof ZodError){
        return res.status(400).json({
            error: { code:'VALIDATION_ERROR', 
                message: 'Invalid request', 
                details:err.flatten().fieldErrors},
        });
    }

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: {
                code: 'INVALID_JSON',
                message: 'Request body is not valid JSON'
            },
        });
    }

    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            error: {
                code: 'PAYLOAD_TOO_LARGE',
                message: 'Request body is too large'
            },
        })
    }

    const status = err.status || 500;
    if(status >= 500) console.error(err);

    res.status(status).json({
        error: {
            code: err.code || 'INTERNAL_ERROR',
            message: status >= 500 ? 'Something went wrong' : err.message,
        },
    });
}
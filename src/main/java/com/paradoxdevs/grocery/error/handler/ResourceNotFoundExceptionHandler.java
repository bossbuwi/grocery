package com.paradoxdevs.grocery.error.handler;

import com.paradoxdevs.grocery.api.response.ErrorResponse;
import com.paradoxdevs.grocery.error.BaseExceptionHandler;
import com.paradoxdevs.grocery.error.ErrorCode;
import com.paradoxdevs.grocery.error.ErrorResponseBuilder;
import com.paradoxdevs.grocery.error.exception.ResourceNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@Slf4j
@Component
public class ResourceNotFoundExceptionHandler extends BaseExceptionHandler<ResourceNotFoundException> {

    public ResourceNotFoundExceptionHandler(ErrorResponseBuilder errorResponseBuilder) {
        super(errorResponseBuilder);
    }

    @Override
    public ResponseEntity<ErrorResponse> handleException(Exception ex, WebRequest request) {
        ResourceNotFoundException resourceNotFoundException = (ResourceNotFoundException) ex;
        return errorResponseBuilder.build(
                request,
                resourceNotFoundException.getErrorCode(),
                resourceNotFoundException.getMessage(),
                null,
                null);
    }
}

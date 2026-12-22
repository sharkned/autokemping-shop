package ru.autokemping.shop.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.ModelAndView;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import ru.autokemping.shop.exception.BusinessException;
import ru.autokemping.shop.exception.NotFoundException;

import java.util.LinkedHashMap;
import java.util.Map;

@ControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(NotFoundException.class)
    public Object notFound(NotFoundException e, HttpServletRequest request) {
        return respond(request, HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler({NoResourceFoundException.class, NoHandlerFoundException.class})
    public Object noRoute(Exception e, HttpServletRequest request) {
        return respond(request, HttpStatus.NOT_FOUND, "Страница не найдена");
    }

    @ExceptionHandler(BusinessException.class)
    public Object business(BusinessException e, HttpServletRequest request) {
        return respond(request, HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> validation(MethodArgumentNotValidException e) {
        Map<String, String> fields = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors()
                .forEach(error -> fields.putIfAbsent(error.getField(), error.getDefaultMessage()));
        return ResponseEntity.badRequest().body(Map.of(
                "error", "Проверьте поля формы",
                "fields", fields));
    }

    @ExceptionHandler({MethodArgumentTypeMismatchException.class, MissingServletRequestParameterException.class})
    public Object badParameter(Exception e, HttpServletRequest request) {
        String message = "Некорректные параметры запроса";
        if (e instanceof MethodArgumentTypeMismatchException mismatch) {
            message = "Некорректное значение параметра «" + mismatch.getName() + "»";
        } else if (e instanceof MissingServletRequestParameterException missing) {
            message = "Не указан обязательный параметр «" + missing.getParameterName() + "»";
        }
        return respond(request, HttpStatus.BAD_REQUEST, message);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, ConstraintViolationException.class})
    public Object badBody(Exception e, HttpServletRequest request) {
        return respond(request, HttpStatus.BAD_REQUEST, "Некорректный формат запроса");
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public Object uploadTooLarge(MaxUploadSizeExceededException e, HttpServletRequest request) {
        return respond(request, HttpStatus.BAD_REQUEST, "Файл слишком большой. Максимальный размер — 5 МБ.");
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public Object methodNotAllowed(HttpRequestMethodNotSupportedException e, HttpServletRequest request) {
        return respond(request, HttpStatus.METHOD_NOT_ALLOWED, "Метод не поддерживается");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public Object integrity(DataIntegrityViolationException e, HttpServletRequest request) {
        log.warn("Конфликт данных при запросе {}: {}", request.getRequestURI(), e.getMostSpecificCause().getMessage());
        return respond(request, HttpStatus.CONFLICT, "Операция конфликтует с существующими данными");
    }

    @ExceptionHandler(Exception.class)
    public Object unexpected(Exception e, HttpServletRequest request) {
        log.error("Необработанная ошибка при запросе {} {}", request.getMethod(), request.getRequestURI(), e);
        return respond(request, HttpStatus.INTERNAL_SERVER_ERROR, "Внутренняя ошибка сервера");
    }

    private Object respond(HttpServletRequest request, HttpStatus status, String message) {
        if (request.getRequestURI().startsWith("/api/")) {
            return ResponseEntity.status(status).body(Map.of(
                    "status", status.value(),
                    "error", message == null ? status.getReasonPhrase() : message));
        }
        String view;
        if (status == HttpStatus.NOT_FOUND) {
            view = "error/404";
        } else if (status == HttpStatus.INTERNAL_SERVER_ERROR) {
            view = "error/500";
        } else {
            view = "error";
        }
        ModelAndView modelAndView = new ModelAndView(view);
        modelAndView.setStatus(status);
        modelAndView.addObject("status", status.value());
        modelAndView.addObject("message", message);
        return modelAndView;
    }
}

package ru.autokemping.shop.web;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.web.servlet.error.ErrorController;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.ModelAndView;

/**
 * Собственная страница ошибок контейнера (заменяет BasicErrorController Spring Boot).
 * Нужна, чтобы при любой ошибке — в том числе при сбое рендеринга шаблона — пользователь
 * видел человеческую HTML-страницу, а не стандартный ответ Tomcat.
 */
@Controller
public class AppErrorController implements ErrorController {

    @RequestMapping("/error")
    public ModelAndView handleError(HttpServletRequest request) {
        Object statusAttr = request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE);
        int status = statusAttr instanceof Integer i ? i : 500;
        HttpStatus httpStatus = HttpStatus.resolve(status);
        if (httpStatus == null) {
            httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
        }

        String message = switch (httpStatus) {
            case BAD_REQUEST -> "Некорректный запрос. Проверьте адрес и параметры.";
            case FORBIDDEN -> "Доступ запрещён.";
            case NOT_FOUND -> "Страница не найдена";
            case METHOD_NOT_ALLOWED -> "Метод не поддерживается";
            default -> null;
        };

        ModelAndView mav = new ModelAndView("error");
        mav.setStatus(httpStatus);
        mav.addObject("status", httpStatus.value());
        mav.addObject("message", message);
        return mav;
    }
}

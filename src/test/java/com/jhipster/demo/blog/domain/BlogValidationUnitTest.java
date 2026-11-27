package com.jhipster.demo.blog.domain;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import java.util.Set;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/**
 * Test de unidad 1 (trabajo final).
 *
 * Verifica las reglas que pusimos en el JDL para la entidad Blog:
 *   name   String required minlength(3)
 *   handle String required minlength(2)
 *
 * No levanta Spring ni base de datos: solo crea objetos Blog en memoria
 * y le pregunta al validador de Jakarta (Bean Validation) si son válidos.
 */
class BlogValidationUnitTest {

    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void crearValidador() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void cerrarValidador() {
        factory.close();
    }

    @Test
    void blogConDatosCorrectosEsValido() {
        Blog blog = new Blog().name("Mi blog").handle("miblog");

        Set<ConstraintViolation<Blog>> errores = validator.validate(blog);

        assertThat(errores).isEmpty();
    }

    @Test
    void blogConNombreDeMenosDe3LetrasNoEsValido() {
        Blog blog = new Blog().name("ab").handle("miblog");

        Set<ConstraintViolation<Blog>> errores = validator.validate(blog);

        assertThat(errores).hasSize(1);
        assertThat(errores.iterator().next().getPropertyPath()).hasToString("name");
    }

    @Test
    void blogSinHandleNoEsValido() {
        Blog blog = new Blog().name("Mi blog"); // handle queda en null

        Set<ConstraintViolation<Blog>> errores = validator.validate(blog);

        assertThat(errores).hasSize(1);
        assertThat(errores.iterator().next().getPropertyPath()).hasToString("handle");
    }
}

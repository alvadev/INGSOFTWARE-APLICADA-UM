package com.jhipster.demo.blog.domain;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

/**
 * Test de unidad 2 (trabajo final).
 *
 * Verifica la relación ManyToMany entre Post y Tag que definimos en el JDL:
 *   relationship ManyToMany { Post{tag(name)} to Tag{entry} }
 *
 * Un post puede tener varios tags y un tag puede estar en varios posts.
 * Tag.addEntry(post) tiene que actualizar los DOS lados de la relación.
 */
class PostTagUnitTest {

    @Test
    void unPostPuedeTenerVariosTags() {
        Post post = new Post().title("Mi primer post");
        Tag java = new Tag().name("java");
        Tag spring = new Tag().name("spring");

        post.addTag(java).addTag(spring);

        assertThat(post.getTags()).containsExactlyInAnyOrder(java, spring);
    }

    @Test
    void quitarUnTagLoSacaDelPost() {
        Post post = new Post().title("Mi primer post");
        Tag java = new Tag().name("java");
        post.addTag(java);

        post.removeTag(java);

        assertThat(post.getTags()).isEmpty();
    }

    @Test
    void agregarUnPostAUnTagActualizaAmbosLados() {
        Post post = new Post().title("Mi primer post");
        Tag java = new Tag().name("java");

        java.addEntry(post);

        assertThat(java.getEntries()).containsExactly(post); // lado del Tag
        assertThat(post.getTags()).containsExactly(java); // lado del Post
    }
}

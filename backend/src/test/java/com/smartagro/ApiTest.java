package com.smartagro;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:prueba;MODE=MySQL;DB_CLOSE_DELAY=-1",
 "spring.datasource.username=sa","spring.datasource.password=","spring.jpa.hibernate.ddl-auto=create-drop"})
@AutoConfigureMockMvc
@org.springframework.test.context.TestExecutionListeners(org.springframework.test.context.support.DependencyInjectionTestExecutionListener.class)
class ApiTest {
 @Autowired MockMvc api;
 @Test void datos() throws Exception {
   api.perform(get("/api/parcelas")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(6));
   for(String path : new String[]{"dashboard/resumen","humedad/historial","riego/estado","alertas","dron/imagenes"})
     api.perform(get("/api/"+path)).andExpect(status().isOk());
 }
 @Test void cuenta() throws Exception {
   String body = """
    {"nombre":"Demo","correo":"demo@example.org","password":"Example123","rol":"ADMIN"}
    """;
   api.perform(post("/api/auth/registro").contentType("application/json").content(body))
      .andExpect(status().isCreated()).andExpect(jsonPath("$.password").doesNotExist()).andExpect(jsonPath("$.rol").value("USER"));
   api.perform(post("/api/auth/login").contentType("application/json").content(body)).andExpect(status().isOk());
   api.perform(post("/api/auth/login").contentType("application/json").content(body.replace("Example123","otra"))).andExpect(status().isUnauthorized());
 }
}


package com.example.interview.controller;

import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
public class SimpleController {

    @GetMapping("/")
    public Map<String, Object> home() {
        Map<String, Object> result = new HashMap<>();
        result.put("status", "success");
        result.put("service", "fruit-store-backend");
        result.put("port", 8081);
        result.put("message", "后端服务正在运行！");
        result.put("timestamp", System.currentTimeMillis());
        return result;
    }

    @GetMapping("/api-test")
    public String apiTest() {
        return "API Test Successful! " + System.currentTimeMillis();
    }

    @GetMapping("/user/checkUsername")
    public Map<String, Object> checkUsername(@RequestParam String username) {
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "用户名检查成功");
        result.put("data", Map.of(
            "username", username,
            "available", true,
            "timestamp", System.currentTimeMillis()
        ));
        return result;
    }

    @PostMapping("/test")
    public Map<String, Object> testPost(@RequestBody(required = false) Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "POST请求成功");
        result.put("data", Map.of(
            "method", "POST",
            "received_data", body != null ? body : "无数据",
            "timestamp", System.currentTimeMillis()
        ));
        return result;
    }

    @GetMapping("/test/ping")
    public String ping() {
        return "pong";
    }

    @GetMapping("/test/echo")
    public Map<String, Object> echo(@RequestParam(required = false) String message) {
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "Echo成功");
        result.put("data", Map.of(
            "your_message", message != null ? message : "Hello",
            "timestamp", System.currentTimeMillis()
        ));
        return result;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        Map<String, Object> result = new HashMap<>();
        result.put("status", "UP");
        result.put("service", "fruit-store-backend");
        result.put("timestamp", System.currentTimeMillis());
        return result;
    }

    @GetMapping("/debug/all-interfaces")
    public Map<String, Object> debug() {
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", "调试接口");
        result.put("data", Map.of(
            "available_endpoints", new String[] {
                "GET /",
                "GET /api-test",
                "GET /user/checkUsername",
                "POST /test",
                "GET /test/ping",
                "GET /test/echo",
                "GET /health"
            },
            "timestamp", System.currentTimeMillis()
        ));
        return result;
    }
}

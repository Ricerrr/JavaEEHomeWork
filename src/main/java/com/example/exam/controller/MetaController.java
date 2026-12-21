package com.example.exam.controller;

import com.example.exam.common.Result;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

/** 公开的元数据：年级、科目、难度选项 */
@RestController
@RequestMapping("/api/meta")
public class MetaController {

    @GetMapping("/options")
    public Result<Map<String, Object>> options() {
        Map<String, Object> map = new LinkedHashMap<>();

        List<Map<String, Object>> grades = new ArrayList<>();
        String[] cn = {"一", "二", "三", "四", "五", "六"};
        for (int i = 1; i <= 6; i++) {
            Map<String, Object> g = new LinkedHashMap<>();
            g.put("value", i);
            g.put("label", cn[i - 1] + "年级");
            grades.add(g);
        }
        map.put("grades", grades);

        List<Map<String, Object>> subjects = new ArrayList<>();
        String[] subNames = {"语文", "数学", "英语"};
        for (int i = 0; i < subNames.length; i++) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("value", i + 1);
            m.put("label", subNames[i]);
            subjects.add(m);
        }
        map.put("subjects", subjects);

        List<Map<String, Object>> stars = new ArrayList<>();
        for (int i = 1; i <= 5; i++) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("value", i);
            m.put("label", "★".repeat(i));
            stars.add(m);
        }
        map.put("stars", stars);

        return Result.ok(map);
    }
}

package com.example.demo.Controler;

import com.example.demo.Repository.DataRepository;
import com.example.demo.data.Curriculum;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/curriculum")
@CrossOrigin(origins = "http://localhost:4200") //para que se conecte el frontend
public class  DataControler {

    @Autowired
    DataRepository dataRepository;

    //obtener todas las notas
    @GetMapping
    public List<Curriculum> getAllCurriculum() {
        return dataRepository.findAll();
    }

    //crear una nueva nota
    @PostMapping
    public Curriculum createCurriculum(@RequestBody Curriculum curriculum) {
        return dataRepository.save(curriculum);
    }

    //editar nota
    @PutMapping("/{id}")
    public Curriculum updateCurriculum(@PathVariable Long id, @RequestBody Curriculum curriculumDetalles) {
        Optional<Curriculum> optionalCurriculum = dataRepository.findById(id);


        if (optionalCurriculum.isPresent()) {
            Curriculum curriculum = optionalCurriculum.get();
            curriculum.setTittle(curriculumDetalles.getTittle());
            curriculum.setDescription(curriculumDetalles.getDescription());

            return dataRepository.save(curriculum);
        } else {
            return null;
        }
    }

    @DeleteMapping("/{id}")
    public String deleteCurriculum(@PathVariable Long id) {
        Optional<Curriculum> optionalCurriculum = dataRepository.findById(id);

        if (optionalCurriculum.isPresent()) {
            dataRepository.delete(optionalCurriculum.get());
            return "Curriculum has been deleted";
        } else {
            return null;
        }
    }
}
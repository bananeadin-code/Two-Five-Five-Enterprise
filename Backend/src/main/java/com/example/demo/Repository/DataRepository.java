package com.example.demo.Repository;

import com.example.demo.data.Curriculum;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DataRepository extends JpaRepository<Curriculum, Long>{

}

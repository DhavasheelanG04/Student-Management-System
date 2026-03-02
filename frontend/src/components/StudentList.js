import React, { useEffect, useState } from 'react';
import { getStudents } from '../services/api';

const StudentList = () => {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const fetchStudents = async () => {
      const res = await getStudents();
      setStudents(res.data);
    };
    fetchStudents();
  }, []);

  return (
    <div className="student-list">
      <h2>Students</h2>
      <ul>
        {students.map(student => (
          <li key={student._id}>{student.name} - {student.rollNumber}</li>
        ))}
      </ul>
    </div>
  );
};

export default StudentList;
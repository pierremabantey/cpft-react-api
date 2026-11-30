import {
  useEffect,
  useState,
} from "react";
 
interface Student {
  id: number | string;
  firstname: string;
  lastname: string;
  course: string;
}
 
interface CreateStudentData {
  firstname: string;
  lastname: string;
  course: string;
}
 
const API_URL = "http://localhost:3001/students";
 
function App() {
  const [students, setStudents] = useState<Student[]>([]);
 
  const [firstname, setFirstname] = useState<string>("");
  const [lastname, setLastname] = useState<string>("");
  const [course, setCourse] = useState<string>("");
 
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
 
  /**
   * Loads all students from JSON Server.
   */
  const fetchStudents = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
 
      const response: Response = await fetch(API_URL);
 
      if (!response.ok) {
        throw new Error(
          `Impossible de charger les étudiants. Erreur HTTP ${response.status}.`,
        );
      }
 
      const data: Student[] = await response.json();
 
      setStudents(data);
    } catch (caughtError: unknown) {
      if (caughtError instanceof Error) {
        setError(caughtError.message);
      } else {
        setError(
          "Une erreur inconnue s'est produite pendant le chargement.",
        );
      }
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => {
    void fetchStudents();
  }, []);
 
  /**
   * Creates a new student.
   */
  const addStudent = async (
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
 
    const normalizedFirstname: string = firstname.trim();
    const normalizedLastname: string = lastname.trim();
    const normalizedCourse: string = course.trim();
 
    if (
      normalizedFirstname === "" ||
      normalizedLastname === "" ||
      normalizedCourse === ""
    ) {
      setError("Tous les champs sont obligatoires.");
      return;
    }
 
    const newStudent: CreateStudentData = {
      firstname: normalizedFirstname,
      lastname: normalizedLastname,
      course: normalizedCourse,
    };
 
    try {
      setSubmitting(true);
      setError(null);
 
      const response: Response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newStudent),
      });
 
      if (!response.ok) {
        throw new Error(
          `Impossible d'ajouter l'étudiant. Erreur HTTP ${response.status}.`,
        );
      }
 
      const createdStudent: Student = await response.json();
 
      setStudents((currentStudents: Student[]) => [
        ...currentStudents,
        createdStudent,
      ]);
 
      setFirstname("");
      setLastname("");
      setCourse("");
    } catch (caughtError: unknown) {
      if (caughtError instanceof Error) {
        setError(caughtError.message);
      } else {
        setError(
          "Une erreur inconnue s'est produite pendant l'ajout.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };
 
  return (
    <main>
      <h1>Gestion des étudiants</h1>
 
      <form onSubmit={addStudent}>
        <div>
          <label htmlFor="firstname">Prénom</label>
 
          <input
            id="firstname"
            type="text"
            value={firstname}
            onChange={(event) => {
              setFirstname(event.target.value);
            }}
            placeholder="Exemple : Afi"
          />
        </div>
 
        <div>
          <label htmlFor="lastname">Nom</label>
 
          <input
            id="lastname"
            type="text"
            value={lastname}
            onChange={(event) => {
              setLastname(event.target.value);
            }}
            placeholder="Exemple : Kossi"
          />
        </div>
 
        <div>
          <label htmlFor="course">Formation</label>
 
          <input
            id="course"
            type="text"
            value={course}
            onChange={(event) => {
              setCourse(event.target.value);
            }}
            placeholder="Exemple : React"
          />
        </div>
 
        <button
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Enregistrement..."
            : "Ajouter l'étudiant"}
        </button>
      </form>
 
      {error !== null && (
        <p role="alert">
          {error}
        </p>
      )}
 
      <hr />
 
      <h2>Liste des étudiants</h2>
 
      {loading ? (
        <p>Chargement des étudiants...</p>
      ) : students.length === 0 ? (
        <p>Aucun étudiant trouvé.</p>
      ) : (
        <ul>
          {students.map((student: Student) => (
            <li key={student.id}>
              {student.firstname} {student.lastname}
              {" — "}
              {student.course}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
 
export default App;
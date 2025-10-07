import React, { useState, useEffect } from 'react';

import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faEdit, faCheck, faTimes } from '@fortawesome/free-solid-svg-icons';

const MarkReviewer = ({ extractedMarks, examType, onSaveComplete }) => {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredMarks, setFilteredMarks] = useState([]);

  useEffect(() => {
    if (extractedMarks && extractedMarks.length > 0) {
      setMarks(extractedMarks.map(mark => ({
        ...mark,
        isValid: true, // Add validation flag for each mark entry
        errors: [] // Array to store validation errors
      })));
    }
  }, [extractedMarks]);

  useEffect(() => {
    // Filter marks based on search term
    if (marks.length > 0) {
      const filtered = marks.filter(mark => 
        mark.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mark.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mark.className.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMarks(filtered);
    }
  }, [marks, searchTerm]);

  // Validate a single mark entry
  const validateMark = (mark) => {
    const errors = [];
    
    // Check if obtained marks is not greater than total marks
    Object.keys(mark.subjects).forEach(subject => {
      const obtainedMarks = parseFloat(mark.subjects[subject].obtained);
      const totalMarks = parseFloat(mark.subjects[subject].total);
      
      if (obtainedMarks > totalMarks) {
        errors.push(`${subject}: Obtained marks cannot exceed total marks`);
      }
      
      if (obtainedMarks < 0) {
        errors.push(`${subject}: Obtained marks cannot be negative`);
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors
    };
  };

  // Update marks for a student
  const handleMarkChange = (studentIndex, subject, field, value) => {
    const updatedMarks = [...marks];
    updatedMarks[studentIndex].subjects[subject][field] = value;
    
    // Validate the updated mark
    const { isValid, errors } = validateMark(updatedMarks[studentIndex]);
    updatedMarks[studentIndex].isValid = isValid;
    updatedMarks[studentIndex].errors = errors;
    
    setMarks(updatedMarks);
  };

  // Save all marks to the database
  const saveMarks = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    // Check if all marks are valid
    const hasInvalidMarks = marks.some(mark => !mark.isValid);
    if (hasInvalidMarks) {
      setError('Please correct validation errors before saving.');
      setLoading(false);
      return;
    }
    
    try {
      const response = await axios.post('/api/marks/save', {
        marks,
        examType
      });
      
      setSuccess('Student marks saved successfully!');
      setEditMode(false);
      
      if (onSaveComplete) {
        onSaveComplete(response.data.marks);
      }
    } catch (error) {
      setError('Failed to save marks: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (!marks || marks.length === 0) {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="bg-primary text-white py-3">
          <h6 className="m-0 font-weight-bold">Review Extracted Marks</h6>
        </Card.Header>
        <Card.Body className="text-center p-5">
          <p>No marks data available. Please upload a mark sheet PDF first.</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="shadow mb-4">
      <Card.Header className="bg-primary text-white py-3 d-flex justify-content-between align-items-center">
        <h6 className="m-0 font-weight-bold">Review Extracted Marks</h6>
        <div>
          <Button 
            variant={editMode ? "light" : "outline-light"} 
            size="sm" 
            onClick={() => setEditMode(!editMode)} 
            className="mr-2"
          >
            <FontAwesomeIcon icon={faEdit} className="mr-1" />
            {editMode ? "Cancel Editing" : "Edit Marks"}
          </Button>
          
          {editMode && (
            <Button 
              variant="success" 
              size="sm" 
              onClick={saveMarks} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner 
                    as="span" 
                    animation="border" 
                    size="sm" 
                    role="status" 
                    aria-hidden="true" 
                    className="mr-1"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faSave} className="mr-1" />
                  Save Marks
                </>
              )}
            </Button>
          )}
        </div>
      </Card.Header>
      <Card.Body>
        {error && (
          <Alert variant="danger" onClose={() => setError('')} dismissible>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert variant="success" onClose={() => setSuccess('')} dismissible>
            {success}
          </Alert>
        )}
        
        <Form.Group className="mb-3">
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Search by student name, roll number, or class..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <Button 
                variant="outline-secondary" 
                onClick={() => setSearchTerm('')}
              >
                Clear
              </Button>
            )}
          </InputGroup>
        </Form.Group>
        
        <div className="table-responsive">
          <Table striped bordered hover>
            <thead className="bg-light">
              <tr>
                <th>Roll No.</th>
                <th>Student Name</th>
                <th>Class</th>
                {marks.length > 0 && marks[0].subjects && Object.keys(marks[0].subjects).map(subject => (
                  <th key={subject}>{subject}</th>
                ))}
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredMarks.map((mark, studentIndex) => (
                <tr key={studentIndex} className={!mark.isValid ? 'table-danger' : ''}>
                  <td>{mark.rollNumber}</td>
                  <td>{mark.studentName}</td>
                  <td>{mark.className}</td>
                  
                  {Object.entries(mark.subjects).map(([subject, scores]) => (
                    <td key={subject}>
                      {editMode ? (
                        <div className="d-flex">
                          <Form.Control
                            type="number"
                            min="0"
                            max={scores.total}
                            value={scores.obtained}
                            onChange={(e) => handleMarkChange(
                              studentIndex, 
                              subject, 
                              'obtained', 
                              e.target.value
                            )}
                            isInvalid={mark.errors.some(err => err.includes(subject))}
                            size="sm"
                            className="mr-1"
                            style={{ width: '60px' }}
                          />
                          <span className="mt-1">/</span>
                          <Form.Control
                            type="number"
                            min="1"
                            value={scores.total}
                            onChange={(e) => handleMarkChange(
                              studentIndex, 
                              subject, 
                              'total', 
                              e.target.value
                            )}
                            size="sm"
                            style={{ width: '60px' }}
                          />
                        </div>
                      ) : (
                        <>{scores.obtained}/{scores.total}</>
                      )}
                    </td>
                  ))}
                  
                  <td>
                    {mark.isValid ? (
                      <span className="text-success">
                        <FontAwesomeIcon icon={faCheck} /> Valid
                      </span>
                    ) : (
                      <div>
                        <span className="text-danger">
                          <FontAwesomeIcon icon={faTimes} /> Errors
                        </span>
                        <ul className="small text-danger mt-1 mb-0">
                          {mark.errors.map((error, i) => (
                            <li key={i}>{error}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        
        {filteredMarks.length === 0 && (
          <div className="text-center py-3">
            <p>No matching students found. Try adjusting your search.</p>
          </div>
        )}
        
        {editMode && (
          <div className="d-flex justify-content-end mt-3">
            <Button 
              variant="success" 
              onClick={saveMarks} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner 
                    as="span" 
                    animation="border" 
                    size="sm" 
                    role="status" 
                    aria-hidden="true" 
                    className="mr-1"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faSave} className="mr-1" />
                  Save Marks
                </>
              )}
            </Button>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default MarkReviewer;

import React, { useState } from 'react';
import './App.css';

const SCHEMA_OPTIONS = [
  { label: 'First Name', value: 'first_name' },
  { label: 'Last Name', value: 'last_name' },
  { label: 'Gender', value: 'gender' },
  { label: 'Age', value: 'age' },
  { label: 'Account Name', value: 'account_name' },
  { label: 'City', value: 'city' },
  { label: 'State', value: 'state' },
];

export default function SegmentBuilder() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [segmentName, setSegmentName] = useState('');
  const [selectedSchemas, setSelectedSchemas] = useState([]);
  const [currentSelection, setCurrentSelection] = useState('');

  const getAvailableOptions = () => {
    const selectedValues = selectedSchemas.map((s) => s.value);
    return SCHEMA_OPTIONS.filter((opt) => !selectedValues.includes(opt.value));
  };

  const handleAddSchema = () => {
    if (currentSelection) {
      const selected = SCHEMA_OPTIONS.find((opt) => opt.value === currentSelection);
      if (selected) {
        setSelectedSchemas([...selectedSchemas, selected]);
        setCurrentSelection('');
      }
    }
  };

  const handleRemoveSchema = (index) => {
    setSelectedSchemas(selectedSchemas.filter((_, i) => i !== index));
  };

  const handleSchemaChange = (index, newValue) => {
    const newSchemas = [...selectedSchemas];
    const selected = SCHEMA_OPTIONS.find((opt) => opt.value === newValue);
    if (selected) {
      newSchemas[index] = selected;
      setSelectedSchemas(newSchemas);
    }
  };

  const handleSaveSegment = async () => {
    if (!segmentName.trim()) {
      alert('Please enter a segment name');
      return;
    }

    if (selectedSchemas.length === 0) {
      alert('Please add at least one schema');
      return;
    }

    const payload = {
      segment_name: segmentName,
      schema: selectedSchemas.map((schema) => ({
        [schema.value]: schema.label,
      })),
    };

    try {
      // const webhookUrl = 'https://httpbin.org/post';
      // const webhookUrl = 'https://webhook.site/9d0e5c4b-1234-4321-9876-abcdef123456';
      const webhookUrl = 'https://cors-anywhere.herokuapp.com/https://webhook.site/9d0e5c4b-1234-4321-9876-abcdef123456';
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      alert('Segment saved successfully!');
      console.log('Payload sent:', payload, response);

      setSegmentName('');
      setSelectedSchemas([]);
      setCurrentSelection('');
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving segment:', error);
      alert('Error saving segment. Check console for details.');
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className={`container ${isSidebarOpen ? 'light' : 'dark'}`}>
      {isSidebarOpen && (
        <div className="left-panel">
          <div className="left-header">
            <span className="back-arrow" onClick={toggleSidebar}>
              {'<'}
            </span>
            <span className="left-title">View Audience</span>
          </div>
          <div className="left-content">
            <button onClick={() => setIsModalOpen(true)} className="save-button">
              Save segment
            </button>
          </div>
        </div>
      )}

      {!isSidebarOpen && (
        <button onClick={toggleSidebar} className="open-sidebar-button">
          Open Sidebar
        </button>
      )}

      {isModalOpen && (
        <div
          // className={`modal-overlay ${isSidebarOpen ? 'half-width' : 'full-width'}`}
          className={`modal-overlay ${isSidebarOpen ? '50%' : '100%'}`}

          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal">
            <div className={`modal-header ${isSidebarOpen ? 'teal' : 'dark'}`}>
              <span className="back-arrow">{'<'}</span>
              <span className="modal-title">Saving Segment</span>
            </div>

            <div className="modal-content">
              <div className="input-section">
                <label className="label">Enter the Name of the Segment</label>
                <input
                  type="text"
                  value={segmentName}
                  onChange={(e) => setSegmentName(e.target.value)}
                  placeholder="Name of the segment"
                  className="input"
                />
              </div>

              <p className="helper-text">
                To save your segment, you need to add the schemas to build the query.
              </p>

              <div className="trait-legend">
                <span className="trait-item">
                  <span className="trait-dot green"></span> - User Traits
                </span>
                <span className="trait-item">
                  <span className="trait-dot pink"></span> - Group Traits
                </span>
              </div>

              <div className="blue-box">
                {selectedSchemas.map((schema, index) => {
                  const availableForThis = getAvailableOptions().concat(schema);
                  const isUserTrait = ['first_name', 'last_name', 'gender', 'age'].includes(
                    schema.value
                  );

                  return (
                    <div key={index} className="schema-row">
                      <span
                        className={`schema-dot ${isUserTrait ? 'green' : 'pink'}`}
                      ></span>
                      <select
                        value={schema.value}
                        onChange={(e) => handleSchemaChange(index, e.target.value)}
                        className="schema-select"
                      >
                        {availableForThis.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleRemoveSchema(index)}
                        className="remove-button"
                      >
                        −
                      </button>
                    </div>
                  );
                })}

                <div className="schema-row">
                  <span className="schema-dot gray"></span>
                  <select
                    value={currentSelection}
                    onChange={(e) => setCurrentSelection(e.target.value)}
                    className="schema-select"
                  >
                    <option value="">Add schema to segment</option>
                    {getAvailableOptions().map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button className="remove-button">−</button>
                </div>
              </div>

              <button
                onClick={handleAddSchema}
                disabled={!currentSelection}
                className="add-schema-link"
              >
                + Add new schema
              </button>

              <div className="footer">
                <button onClick={handleSaveSegment} className="save-segment-button">
                  Save the Segment
                </button>
                <button onClick={() => setIsModalOpen(false)} className="cancel-button">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

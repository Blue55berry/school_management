// components/Admin/FeeStructureManagement.jsx
import React, { useState, useEffect } from "react";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";
import api from "../../api";
import Sidebar from "../Layout/Sidebar";
import PageContent from "../Layout/PageContent";

const FeeStructureManagement = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [feeTypes, setFeeTypes] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [feeStructure, setFeeStructure] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("add"); // 'add', 'edit'
  const [formData, setFormData] = useState({
    feeTypeId: "",
    amount: "",
    frequency: "monthly",
    dueDay: 10,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchClasses();
    fetchFeeTypes();
    fetchAcademicYears();
  }, []);

  useEffect(() => {
    if (selectedClass && selectedYear) {
      fetchFeeStructure();
    }
  }, [selectedClass, selectedYear]);

  const fetchClasses = async () => {
    try {
      const res = await api.get("/classes");
      setClasses(res.data.data);

      // Set first class as default if available
      if (res.data.data.length > 0) {
        setSelectedClass(res.data.data[0].id);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
      setError("Failed to load classes");
    }
  };

  const fetchFeeTypes = async () => {
    try {
      const res = await api.get("/fee-types");
      setFeeTypes(res.data.data);
    } catch (error) {
      console.error("Error fetching fee types:", error);
      setError("Failed to load fee types");
    }
  };

  const fetchAcademicYears = async () => {
    try {
      const res = await api.get("/academic-years");
      setAcademicYears(res.data.data);

      // Set current academic year as default
      const currentYear = res.data.data.find((year) => year.is_current);
      if (currentYear) {
        setSelectedYear(currentYear.id);
      }
    } catch (error) {
      console.error("Error fetching academic years:", error);
      setError("Failed to load academic years");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFeeStructure = async () => {
    try {
      setIsLoading(true);
      const res = await api.get(
        `/fee-structure/class/${selectedClass}?academicYearId=${selectedYear}`
      );
      setFeeStructure(res.data.data);
    } catch (error) {
      console.error("Error fetching fee structure:", error);
      setError("Failed to load fee structure");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openAddModal = () => {
    setModalType("add");
    setFormData({
      feeTypeId: "",
      amount: "",
      frequency: "monthly",
      dueDay: 10,
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (fee) => {
    setModalType("edit");
    setFormData({
      id: fee.id,
      feeTypeId: fee.fee_type_id,
      amount: fee.amount,
      frequency: fee.frequency,
      dueDay: fee.due_day,
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await api.post("/fee-structure", {
        feeTypeId: formData.feeTypeId,
        classId: selectedClass,
        academicYearId: selectedYear,
        amount: formData.amount,
        frequency: formData.frequency,
        dueDay: formData.dueDay,
      });

      setSuccess("Fee structure saved successfully");
      setTimeout(() => {
        setShowModal(false);
        fetchFeeStructure();
      }, 2000);
    } catch (error) {
      console.error("Error saving fee structure:", error);
      setError(error.response?.data?.message || "Failed to save fee structure");
    }
  };

  const deleteFeeStructure = async (id) => {
    if (
      !window.confirm("Are you sure you want to delete this fee structure?")
    ) {
      return;
    }

    try {
      await api.delete(`/fee-structure/${id}`);
      setSuccess("Fee structure deleted successfully");
      fetchFeeStructure();
      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (error) {
      console.error("Error deleting fee structure:", error);
      setError(
        error.response?.data?.message || "Failed to delete fee structure"
      );
      setTimeout(() => {
        setError("");
      }, 3000);
    }
  };

  const handleFeeTypeModal = () => {
    // TODO: Implement a modal to add/edit fee types
    alert("Fee type management would be implemented here.");
  };

  const formatDueDay = (day) => {
    if (day > 3 && day < 21) return `${day}th`; // Handles 11th, 12th, 13th
    switch (day % 10) {
      case 1: return `${day}st`;
      case 2: return `${day}nd`;
      case 3: return `${day}rd`;
      default: return `${day}th`;
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Fee Structure Management">
        <div className="mb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="flex flex-wrap gap-4">
            <div>
              <label
                htmlFor="selectedClass"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Class
              </label>
              <select
                id="selectedClass"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
              >
                {classes.map((classItem) => (
                  <option key={classItem.id} value={classItem.id}>
                    {classItem.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="selectedYear"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Academic Year
              </label>
              <select
                id="selectedYear"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
              >
                {academicYears.map((year) => (
                  <option key={year.id} value={year.id}>
                    {year.year_name} {year.is_current ? "(Current)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleFeeTypeModal}
              className="bg-secondary hover:bg-secondary-dark text-white font-bold py-2 px-4 rounded flex items-center justify-center"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Manage Fee Types
            </button>

            <button
              onClick={openAddModal}
              className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded flex items-center justify-center"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add Fee
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4">
            <p>{success}</p>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {feeStructure.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  No fee structure defined for this class and academic year.
                </p>
                <button
                  onClick={openAddModal}
                  className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                >
                  <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
                  Add Fee Structure
                </button>
              </div>
            ) : (
              <>
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Fee Type
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Amount
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Frequency
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Due Date
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {feeStructure.map((fee) => (
                      <tr key={fee.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {fee.fee_type_name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {fee.fee_type_description}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            ${parseFloat(fee.amount).toFixed(2)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 capitalize">
                            {fee.frequency.replace("_", " ")}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDueDay(fee.due_day)}{" "}
                            day of
                            {fee.frequency === "monthly"
                              ? " each month"
                              : fee.frequency === "quarterly"
                              ? " each quarter"
                              : fee.frequency === "half_yearly"
                              ? " each half-year"
                              : fee.frequency === "yearly"
                              ? " the year"
                              : fee.frequency === "one_time"
                              ? "" // No 'day of' for one-time fees
                              : " the period"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => openEditModal(fee)}
                            className="text-indigo-600 hover:text-indigo-900 mr-3"
                            title="Edit Fee"
                          >
                            <PencilIcon className="h-5 w-5 inline" />
                          </button>
                          <button
                            onClick={() => deleteFeeStructure(fee.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Fee"
                          >
                            <TrashIcon className="h-5 w-5 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="bg-gray-50 px-6 py-4 flex justify-end items-center">
                  <p className="text-lg font-semibold text-gray-800">Total Annual Fee: ${feeStructure.reduce((sum, fee) => sum + parseFloat(fee.amount), 0).toFixed(2)}</p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Modal for Add/Edit Fee Structure */}
        {showModal && (
          <div className="fixed inset-0 overflow-y-auto z-50">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div
                className="fixed inset-0 transition-opacity"
                aria-hidden="true"
              >
                <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
              </div>

              <span
                className="hidden sm:inline-block sm:align-middle sm:h-screen"
                aria-hidden="true"
              >
                &#8203;
              </span>

              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <form onSubmit={handleSubmit}>
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                      {modalType === "add"
                        ? "Add Fee Structure"
                        : "Edit Fee Structure"}
                    </h3>

                    {error && (
                      <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
                        <p>{error}</p>
                      </div>
                    )}

                    {success && (
                      <div className="mb-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4">
                        <p>{success}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label
                          htmlFor="feeTypeId"
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          Fee Type
                        </label>
                        <select
                          id="feeTypeId"
                          name="feeTypeId"
                          required
                          value={formData.feeTypeId}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        >
                          <option value="">Select Fee Type</option>
                          {feeTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                              {type.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="amount"
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          Amount ($)
                        </label>
                        <input
                          type="number"
                          id="amount"
                          name="amount"
                          required
                          min="0"
                          step="0.01"
                          value={formData.amount}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="frequency"
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          Frequency
                        </label>
                        <select
                          id="frequency"
                          name="frequency"
                          required
                          value={formData.frequency}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        >
                          <option value="monthly">Monthly</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="half_yearly">Half Yearly</option>
                          <option value="yearly">Yearly</option>
                          <option value="one_time">One Time</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="dueDay"
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          Due Day
                        </label>
                        <input
                          type="number"
                          id="dueDay"
                          name="dueDay"
                          required
                          min="1"
                          max="31"
                          value={formData.dueDay}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                          Day of the{" "}
                          {formData.frequency === "monthly"
                            ? "month"
                            : formData.frequency === "quarterly"
                            ? "quarter"
                            : formData.frequency === "half_yearly"
                            ? "half-year"
                            : formData.frequency === "yearly"
                            ? "year"
                            : "period"}{" "}
                          when fee is due
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      {modalType === "add" ? "Add Fee" : "Update Fee"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </PageContent>
    </div>
  );
};

export default FeeStructureManagement;

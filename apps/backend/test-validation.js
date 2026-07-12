const axios = require('axios');
async function test() {
  try {
    await axios.patch('http://localhost:5050/api/v1/orders/1/status', {
      status: 'completed',
      notes: 'Approved for handover by manager'
    });
  } catch (e) {
    console.error(e.response?.data);
  }
  try {
    await axios.post('http://localhost:5050/api/v1/orders/1/services', {
      serviceId: null,
      finalPrice: 100,
      technicianNotes: 'Test'
    });
  } catch (e) {
    console.error(e.response?.data);
  }
}
test();

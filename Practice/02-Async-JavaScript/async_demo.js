// Practice 02: Asynchronous JavaScript (Promises, async/await, Promise.all, Error Handling)

function delay(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function fetchUser(id) {
  if (id <= 0) return Promise.reject(new Error('Invalid user ID'));
  return delay(30, { id, name: 'Muskan', role: 'Student' });
}

function fetchCourses(userId) {
  return delay(30, [`FSD-I (for user ${userId})`, 'DBMS', 'DSA']);
}

async function run() {
  try {
    const user = await fetchUser(1);
    const [courses, notifications] = await Promise.all([
      fetchCourses(user.id),
      delay(20, ['Assignment 5 due soon']),
    ]);

    console.log('User:', user);
    console.log('Courses:', courses);
    console.log('Notifications:', notifications);

    // Graceful rejection handling
    await fetchUser(-1);
  } catch (err) {
    console.log('Caught expected error:', err.message);
  }
}

run();

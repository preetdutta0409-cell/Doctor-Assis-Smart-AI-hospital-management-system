const admin = require('firebase-admin');
const bcrypt = require('bcryptjs');

// Initialize Firebase Admin
const serviceAccount = require('./config/serviceAccountKey.json');

console.log('🔧 Initializing Firebase Admin...');
console.log('📋 Project ID:', serviceAccount.project_id);

try {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id,
        databaseURL: `https://${serviceAccount.project_id}.firebaseio.com`
    });

    const db = admin.firestore();

    console.log('✅ Firebase Admin initialized successfully');
    console.log('🔍 Attempting to connect to Firestore...\n');

    // Test connection first
    async function testConnection() {
        try {
            // Try to list collections (this will fail if Firestore doesn't exist)
            const collections = await db.listCollections();
            console.log(`✅ Firestore connection successful! Found ${collections.length} collections.`);
            return true;
        } catch (error) {
            console.error('❌ Firestore connection failed!');
            console.error('Error:', error.message);
            console.error('\n⚠️  PLEASE CHECK:');
            console.error('1. Go to: https://console.firebase.google.com/project/' + serviceAccount.project_id + '/firestore');
            console.error('2. Make sure Firestore Database is created');
            console.error('3. Database should be in "Native mode"');
            console.error('4. Security rules should be in "Test mode" for development');
            console.error('\n💡 If the database doesn\'t exist, create it first, then run this script again.\n');
            return false;
        }
    }

    async function seedDatabase() {
        console.log('🌱 Starting database seed...\n');

        try {
            // Test connection first
            const connected = await testConnection();
            if (!connected) {
                process.exit(1);
            }

            // Hash password for all users
            const hashedPassword = await bcrypt.hash('password', 10);

            // 1. Create Admin User
            console.log('📝 Creating admin user...');
            const adminRef = await db.collection('users').add({
                email: 'admin@test.com',
                password: hashedPassword,
                name: 'Admin User',
                role: 'admin',
                phone: '1234567890',
                createdAt: new Date().toISOString()
            });
            console.log('✅ Admin created:', adminRef.id);

            // 2. Create Doctor Users
            console.log('\n📝 Creating doctor users...');

            const doctor1Ref = await db.collection('users').add({
                email: 'doctor@test.com',
                password: hashedPassword,
                name: 'Dr. Smith',
                role: 'doctor',
                phone: '9876543210',
                specialty: 'General Medicine',
                createdAt: new Date().toISOString()
            });
            console.log('✅ Doctor 1 created:', doctor1Ref.id);

            const doctor2Ref = await db.collection('users').add({
                email: 'doctor2@test.com',
                password: hashedPassword,
                name: 'Dr. Johnson',
                role: 'doctor',
                phone: '9876543211',
                specialty: 'Cardiology',
                createdAt: new Date().toISOString()
            });
            console.log('✅ Doctor 2 created:', doctor2Ref.id);

            // 3. Create Patient User
            console.log('\n📝 Creating patient user...');
            const patientRef = await db.collection('users').add({
                email: 'patient@test.com',
                password: hashedPassword,
                name: 'John Doe',
                role: 'patient',
                phone: '5555555555',
                age: 30,
                gender: 'male',
                createdAt: new Date().toISOString()
            });
            console.log('✅ Patient created:', patientRef.id);

            // 4. Create Shifts for Today and Tomorrow
            console.log('\n📝 Creating shifts...');

            const today = new Date().toISOString().split('T')[0];
            const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

            await db.collection('shifts').add({
                doctorId: doctor1Ref.id,
                doctorName: 'Dr. Smith',
                date: today,
                shiftType: 'morning',
                startTime: '09:00',
                endTime: '12:00',
                createdAt: new Date().toISOString()
            });

            await db.collection('shifts').add({
                doctorId: doctor1Ref.id,
                doctorName: 'Dr. Smith',
                date: today,
                shiftType: 'evening',
                startTime: '12:00',
                endTime: '17:00',
                createdAt: new Date().toISOString()
            });

            await db.collection('shifts').add({
                doctorId: doctor2Ref.id,
                doctorName: 'Dr. Johnson',
                date: today,
                shiftType: 'morning',
                startTime: '09:00',
                endTime: '12:00',
                createdAt: new Date().toISOString()
            });

            await db.collection('shifts').add({
                doctorId: doctor2Ref.id,
                doctorName: 'Dr. Johnson',
                date: tomorrow,
                shiftType: 'evening',
                startTime: '12:00',
                endTime: '17:00',
                createdAt: new Date().toISOString()
            });

            console.log('✅ Shifts created');

            // 5. Create Initial Analytics Document
            console.log('\n📝 Creating initial analytics...');
            await db.collection('analytics').doc(today).set({
                date: today,
                patientsCount: 0,
                appointmentsCount: 0,
                totalWaitTime: 0,
                appointmentsByHour: {},
                appointmentsByDoctor: {}
            });
            console.log('✅ Analytics initialized');

            console.log('\n✨ Database seeded successfully!\n');
            console.log('📧 Test Credentials:');
            console.log('   Admin:   admin@test.com / password');
            console.log('   Doctor:  doctor@test.com / password');
            console.log('   Doctor2: doctor2@test.com / password');
            console.log('   Patient: patient@test.com / password\n');

            process.exit(0);
        } catch (error) {
            console.error('❌ Error seeding database:', error.message);
            console.error('\nFull error:', error);
            process.exit(1);
        }
    }

    seedDatabase();

} catch (error) {
    console.error('❌ Failed to initialize Firebase Admin:', error.message);
    process.exit(1);
}

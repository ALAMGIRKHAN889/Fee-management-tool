'use client';
import { useParams } from 'next/navigation';
import StudentForm from '@/components/StudentForm';

export default function EditStudent() {
  const { id } = useParams();
  return <StudentForm id={id} />;
}

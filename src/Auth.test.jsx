import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

const firebaseMocks = vi.hoisted(() => ({
  auth: {},
  db: {},
  createUserWithEmailAndPassword: vi.fn(),
  onAuthStateChanged: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  updateProfile: vi.fn(),
  doc: vi.fn(),
  getDoc: vi.fn(),
  serverTimestamp: vi.fn(),
  setDoc: vi.fn(),
}))

vi.mock('./firebase', () => ({
  auth: firebaseMocks.auth,
  db: firebaseMocks.db,
  firebaseReady: true,
}))

vi.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: firebaseMocks.createUserWithEmailAndPassword,
  onAuthStateChanged: firebaseMocks.onAuthStateChanged,
  signInWithEmailAndPassword: firebaseMocks.signInWithEmailAndPassword,
  signOut: firebaseMocks.signOut,
  updateProfile: firebaseMocks.updateProfile,
}))

vi.mock('firebase/firestore', () => ({
  doc: firebaseMocks.doc,
  getDoc: firebaseMocks.getDoc,
  serverTimestamp: firebaseMocks.serverTimestamp,
  setDoc: firebaseMocks.setDoc,
}))

describe('Firebase account registration', () => {
  beforeEach(() => {
    cleanup()
    localStorage.clear()
    window.history.replaceState({}, '', '/login')
    firebaseMocks.createUserWithEmailAndPassword.mockResolvedValue({
      user: { uid: 'runner-123', displayName: null, email: 'maya@example.com' },
    })
    firebaseMocks.onAuthStateChanged.mockImplementation((_auth, callback) => {
      callback(null)
      return () => {}
    })
    firebaseMocks.doc.mockImplementation((_db, collection, uid) => `${collection}/${uid}`)
    firebaseMocks.serverTimestamp.mockReturnValue('server-time')
    firebaseMocks.updateProfile.mockResolvedValue()
    firebaseMocks.setDoc.mockResolvedValue()
  })

  it('creates an auth account and stores its profile in Firestore', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('tab', { name: /create account/i }))
    await user.type(screen.getByLabelText('Full name'), 'Maya Chen')
    await user.type(screen.getByLabelText('Email address'), 'Maya@Example.com')
    await user.type(screen.getByLabelText('Password'), 'runner123')
    await user.click(screen.getByRole('button', { name: 'Submit account creation' }))

    expect(firebaseMocks.createUserWithEmailAndPassword).toHaveBeenCalledWith(
      firebaseMocks.auth,
      'maya@example.com',
      'runner123',
    )
    expect(firebaseMocks.updateProfile).toHaveBeenCalledWith(
      { uid: 'runner-123', displayName: null, email: 'maya@example.com' },
      { displayName: 'Maya Chen' },
    )
    expect(firebaseMocks.setDoc).toHaveBeenCalledWith('users/runner-123', {
      uid: 'runner-123',
      displayName: 'Maya Chen',
      email: 'maya@example.com',
      createdAt: 'server-time',
    })
    expect(await screen.findByRole('heading', { name: 'Your feed.' })).not.toBeNull()
  })

  it('signs in and loads the Firestore profile', async () => {
    const user = userEvent.setup()
    firebaseMocks.signInWithEmailAndPassword.mockResolvedValue({
      user: { uid: 'runner-123', displayName: 'Maya Chen', email: 'maya@example.com' },
    })
    firebaseMocks.getDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ displayName: 'Maya Chen' }),
    })
    render(<App />)

    await user.type(screen.getByLabelText('Email address'), 'Maya@Example.com')
    await user.type(screen.getByLabelText('Password'), 'runner123')
    await user.click(screen.getByRole('button', { name: 'Submit login' }))

    expect(firebaseMocks.signInWithEmailAndPassword).toHaveBeenCalledWith(
      firebaseMocks.auth,
      'maya@example.com',
      'runner123',
    )
    expect(firebaseMocks.getDoc).toHaveBeenCalledWith('users/runner-123')
    expect(await screen.findByRole('heading', { name: 'Your feed.' })).not.toBeNull()
  })
})

import React from 'react'
import {createRoot} from 'react-dom/client'
import Studio from '../../src/app/belajar/akademi/studio'
import courses from '../../src/app/belajar/akademi/courses.json'
createRoot(document.getElementById('app')).render(<Studio courses={courses} scope="demo"/>)

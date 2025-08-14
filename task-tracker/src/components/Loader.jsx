import React from 'react'
import style from "./style.module.css"

export default function Loader() {
  return (
    <div className={style.loader_overlay}>
      <span className={style.loader}>

      </span>
    </div>
  )
}

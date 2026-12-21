import { useEffect } from 'react'
import { describeError } from '../../platform/errors'
import { useCheck } from '../useDiagnostics'

/** Check h: printing works. The sample stands in for the report for the speech therapist. */
export function PrintCheck() {
  const { setFacts } = useCheck('h')

  useEffect(() => {
    const onAfterPrint = () => setFacts({ afterprint: 'fired' })
    window.addEventListener('afterprint', onAfterPrint)
    return () => window.removeEventListener('afterprint', onAfterPrint)
  }, [setFacts])

  function print() {
    try {
      window.print()
      setFacts({ printCall: 'returned' })
    } catch (err) {
      setFacts({ printCall: `threw ${describeError(err)}` })
    }
  }

  return (
    <>
      <div className="print-sample">
        <h3>דוח לקלינאית התקשורת (דוגמה)</h3>
        <p>
          זה דף לבדיקת הדפסה. בדוח האמיתי יופיעו המילים שתורגלו, כמה פעמים כל מילה נאמרה, ומה השתנה מאז
          הדוח הקודם.
        </p>
        <table>
          <thead>
            <tr>
              <th>מילה</th>
              <th>ניסיונות</th>
              <th>נאמרה נכון</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>כדור</td>
              <td>6</td>
              <td>5</td>
            </tr>
            <tr>
              <td>משאית</td>
              <td>4</td>
              <td>2</td>
            </tr>
            <tr>
              <td>תפוח</td>
              <td>5</td>
              <td>4</td>
            </tr>
          </tbody>
        </table>
      </div>
      <button type="button" className="button primary" onClick={print}>
        🖨️ הדפסה
      </button>
    </>
  )
}

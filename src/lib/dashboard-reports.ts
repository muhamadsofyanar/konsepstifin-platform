export const reportPeriods = [7, 30, 90] as const;
export function reportPeriod(input: unknown) {
  return reportPeriods.find(days => String(days) === input) ?? 30;
}

// All boundaries use the same Jakarta calendar day, including zero-activity days.
const start = "((now() AT TIME ZONE 'Asia/Jakarta')::date - ($1::int - 1))";
const since = "(" + start + "::timestamp AT TIME ZONE 'Asia/Jakarta')";
export const activityQuery = `
  WITH days AS (
    SELECT ${start} + i AS day FROM generate_series(0, $1::int - 1) i
  ), leads AS (
    SELECT (created_at AT TIME ZONE 'Asia/Jakarta')::date AS day, count(*) AS n
    FROM public_interest_leads WHERE created_at BETWEEN ${since} AND now() GROUP BY 1
  ), orders AS (
    SELECT (created_at AT TIME ZONE 'Asia/Jakarta')::date AS day, count(*) AS n
    FROM commerce_orders WHERE NOT is_simulation AND state <> 'cancelled'
      AND created_at BETWEEN ${since} AND now() GROUP BY 1
  ), payments AS (
    SELECT (l.created_at AT TIME ZONE 'Asia/Jakarta')::date AS day, sum(l.amount) AS amount
    FROM commerce_ledger l JOIN commerce_orders o ON o.id=l.order_id
    WHERE NOT o.is_simulation AND l.created_at BETWEEN ${since} AND now() GROUP BY 1
  )
  SELECT to_char(days.day,'DD/MM') AS label, coalesce(leads.n,0) AS leads,
    coalesce(orders.n,0) AS orders, coalesce(payments.amount,0) AS amount
  FROM days LEFT JOIN leads USING(day) LEFT JOIN orders USING(day)
    LEFT JOIN payments USING(day) ORDER BY days.day`;
export const productsQuery = `
  SELECT line->>'name' AS name, sum((line->>'quantity')::int) AS units
  FROM commerce_orders o CROSS JOIN LATERAL jsonb_array_elements(o.lines) line
  WHERE NOT o.is_simulation AND o.state='issued' AND o.created_at BETWEEN ${since} AND now()
    AND (SELECT sum(amount) FROM commerce_ledger WHERE order_id=o.id)=o.total
  GROUP BY 1 ORDER BY units DESC, name LIMIT 5`;
export const recentQuery = `
  SELECT l.id, o.id AS order_id, o.number, l.kind, l.amount, l.created_at
  FROM commerce_ledger l JOIN commerce_orders o ON o.id=l.order_id
  WHERE NOT o.is_simulation AND l.created_at BETWEEN ${since} AND now()
  ORDER BY l.created_at DESC,l.id DESC LIMIT 5`;

export const signupsQuery=`SELECT to_char(created_at AT TIME ZONE 'Asia/Jakarta','DD/MM') AS label,
 count(*) AS users FROM platform_users WHERE created_at BETWEEN ${since} AND now() GROUP BY 1`;

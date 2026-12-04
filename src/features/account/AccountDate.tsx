const nepalDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  hourCycle: 'h23',
  timeZone: 'Asia/Kathmandu',
});

export function AccountDate({ value }: { value: string }) {
  return <time dateTime={value}>{nepalDate.format(new Date(value))}</time>;
}

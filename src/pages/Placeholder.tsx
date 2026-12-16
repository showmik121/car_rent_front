import { PageHeader } from '../components/ui'

/** যেসব পেজ এখনো বানানো হয়নি */
export default function Placeholder({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <p className="mx-5 rounded-3xl bg-surf p-6 text-center text-mu">এই পেজ শিগগির আসছে।</p>
    </>
  )
}

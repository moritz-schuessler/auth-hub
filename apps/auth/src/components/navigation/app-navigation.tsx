import { Button } from "@auth-plattform/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@auth-plattform/ui/components/sheet"
import { Menu01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Link, useRouter } from "@tanstack/react-router"
import { useState } from "react"
import type { PropsWithChildren } from "react"
import { authClient } from "@/lib/auth/client/auth-client"

type AppNavigationProps = PropsWithChildren<{
  isAdmin: boolean
}>

type NavigationLinksProps = {
  isAdmin: boolean
  onNavigate?: () => void
}

const NavigationLinks = ({ isAdmin, onNavigate }: NavigationLinksProps) => {
  return (
    <nav className="flex flex-col divide-y divide-border">
      <div className="p-4">
        <div className="text-lg text-muted-foreground">App</div>
        <div>
          <Button
            variant="link"
            nativeButton={false}
            render={
              <Link
                to="/dashboard"
                onClick={onNavigate}
                activeProps={{
                  className: "text-primary",
                }}
              >
                Dashboard
              </Link>
            }
          />
          <div>
            <Button
              variant="link"
              nativeButton={false}
              render={
                <Link
                  to="/account"
                  onClick={onNavigate}
                  activeProps={{
                    className: "text-primary",
                  }}
                >
                  Account
                </Link>
              }
            />
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="p-4">
          <div className="text-lg text-muted-foreground">Admin</div>
          <div>
            <Button
              variant="link"
              nativeButton={false}
              render={
                <Link
                  to="/admin/users"
                  onClick={onNavigate}
                  activeProps={{
                    className: "text-primary",
                  }}
                >
                  Users
                </Link>
              }
            />
            <div>
              <Button
                variant="link"
                nativeButton={false}
                render={
                  <Link
                    to="/admin/oauth-clients"
                    onClick={onNavigate}
                    activeProps={{
                      className: "text-primary",
                    }}
                  >
                    OAuth Clients
                  </Link>
                }
              />
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

const AppNavigation = ({ children, isAdmin }: AppNavigationProps) => {
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleSignOut = () => {
    authClient.signOut().then(() => {
      router.invalidate()
    })
  }

  return (
    <div className="flex h-dvh flex-col divide-y divide-border">
      <header className="flex justify-between p-4">
        <div className="flex items-center gap-2">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open navigation"
                />
              }
            >
              <HugeiconsIcon icon={Menu01Icon} strokeWidth={2} />
            </SheetTrigger>
            <SheetContent side="left" className="gap-0 md:hidden">
              <SheetHeader className="border-b border-border">
                <SheetTitle>Navigation</SheetTitle>
              </SheetHeader>
              <NavigationLinks
                isAdmin={isAdmin}
                onNavigate={() => setIsMenuOpen(false)}
              />
            </SheetContent>
          </Sheet>
          <Button
            variant="link"
            nativeButton={false}
            render={<Link to="/dashboard">auth-plattform</Link>}
          />
        </div>
        <Button variant={"destructive"} onClick={handleSignOut}>
          Signout
        </Button>
      </header>
      <div className="flex size-full divide-x divide-border">
        <aside className="hidden w-3xs md:block">
          <NavigationLinks isAdmin={isAdmin} />
        </aside>
        {children}
      </div>
    </div>
  )
}

export default AppNavigation

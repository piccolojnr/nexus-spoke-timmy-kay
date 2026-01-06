export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-muted/50 p-4">
            <div className="w-full max-w-md space-y-8">
                <div className="flex justify-center">
                    {/* Brand logo slot */}
                    <div className="h-12 w-12 rounded-lg bg-primary" />
                </div>
                {children}
            </div>
        </div>
    );
}

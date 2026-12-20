# Check that malformed report options fail before design linking.
set root [file normalize [file join [file dirname [info script]] .. ..]]
source [file join $root tests framework.tcl]
source [file join $root src shell commands.tcl]

::tempo::test::suite "Timing report option validation"

foreach {args diagnostic} {
    {-nworst}                 {requires a value}
    {-delay_type -nworst 2}   {must be max or min}
    {-delay_type slow}        {must be max or min}
    {-nworst 0}               {must be a positive integer}
    {-nworst foo}             {must be a positive integer}
    {-nworst 2 -nworst 3}      {duplicate report_timing option: -nworst}
    {-delay_type min -delay_type max} {duplicate report_timing option: -delay_type}
    {-nworste 2}              {unknown report_timing option}
    {-delay_type min -nworst 2} {must be loaded prior to linking}
} {
    ::tempo::test::test "Validate $args" {
        set status [catch {::tempo::shell::report_timing {*}$args} message]
        ::tempo::test::assert_equal $status 1
        ::tempo::test::assert_true [expr {[string first $diagnostic $message] >= 0}]
    }
}

::tempo::test::test "Batch mode does not silently accept a misspelled path-count option" {
    set fd [file tempfile script]
    try {
        puts $fd [list source [file join $root demos demo_sky130.tcl]]
        puts $fd {report_timing -nworste 2}
        puts $fd {puts unexpected-continuation}
        close $fd
        set status [catch {exec [file join $root bin tempo] -f $script 2>@1} output]
        ::tempo::test::assert_equal $status 1
        ::tempo::test::assert_true [expr {[string first "DEMO EXECUTION COMPLETE" $output] >= 0}]
        ::tempo::test::assert_true [expr {[string first "unknown report_timing option: -nworste" $output] >= 0}]
        ::tempo::test::assert_true [expr {[string first "unexpected-continuation" $output] < 0}]
    } finally {
        file delete -force $script
    }
}

exit [::tempo::test::report]

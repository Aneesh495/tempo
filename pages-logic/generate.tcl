# Fixed textbook Boolean functions only; no user-provided Tcl expression.
source src/synth/boolean.tcl
set cases {
    {majority {Majority} {(A & B) | (A & C) | (B & C)}}
    {parity {Odd parity} {A ^ B ^ C}}
    {choose {Select A or B} {(C & B) | (!C & A)}}
    {and3 {Conjunction} {A & B & C}}
    {implication {Implication} {(!A) | B}}
}
set vars {A B C}
file mkdir build-logic
set fp [open build-logic/cases.json w]
puts $fp "\["
set first 1
foreach case $cases {
    lassign $case id label expression
    set result [::tempo::synth::bool::truth_table $expression $vars]
    if {!$first} { puts $fp "," }
    set first 0
    puts -nonewline $fp "{\"id\":\"$id\",\"label\":\"$label\",\"expression\":\"$expression\",\"truth\":\"$result\",\"slices\":{"
    set vf 1
    foreach v $vars {
        set low [::tempo::synth::bool::truth_table [::tempo::synth::bool::cofactor_neg $expression $v] $vars]
        set high [::tempo::synth::bool::truth_table [::tempo::synth::bool::cofactor_pos $expression $v] $vars]
        set vi [lsearch -exact $vars $v]
        for {set row 0} {$row < 8} {incr row} {
            set chosen [expr {($row >> $vi) & 1 ? [string index $high $row] : [string index $low $row]}]
            if {$chosen ne [string index $result $row]} { error "Shannon expansion mismatch for $id, $v, $row" }
        }
        if {!$vf} { puts -nonewline $fp "," }
        set vf 0
        puts -nonewline $fp "\"$v\":{\"low\":\"$low\",\"high\":\"$high\"}"
    }
    puts -nonewline $fp "}}"
}
puts $fp "\]"
close $fp
puts "Verified 120 native Tcl Shannon reconstruction rows across five fixed textbook functions and three variables."

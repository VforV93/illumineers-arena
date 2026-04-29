import { CharacterCard } from '../../../core/card/CharacterCard';

// rules_text: <Ward> (Opponents can't choose this character except to challenge.)
// Ward is handled by the engine via keywords[].

export default class MerryweatherFeistyFairy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '139_WIL',
            internalName: 'merryweather_feisty fairy',
        };
    }
}

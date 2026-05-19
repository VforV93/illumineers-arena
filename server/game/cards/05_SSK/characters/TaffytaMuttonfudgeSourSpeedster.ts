// rules_text: Shift 2 NEW ROSTER Once per turn, when this character moves to a location, gain 2 lore.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TaffytaMuttonfudgeSourSpeedster extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '117_SSK',
            internalName: 'taffyta muttonfudge_sour speedster',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NEW ROSTER] Once per turn, when this character moves to a location, gain 2 lore.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                [EventName.OnCharacterMovesToLocation]: (event, context) => event.fromCharacter === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 2 })
        });
    }
}

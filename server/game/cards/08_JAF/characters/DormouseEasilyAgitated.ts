import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: VERY RUDE INDEED When you play this character, you may put 1 damage counter on chosen character.
export default class DormouseEasilyAgitated extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '103_JAF',
            internalName: 'dormouse_easily agitated',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[VERY RUDE INDEED] When you play this character, you may put 1 damage counter on chosen character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damageCounter({ type: DamageCounterType.Add, amount: 1 }),
            },
        });
    }
}

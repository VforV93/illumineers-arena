import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HOW SWEET When you play this character, chosen character gets +2 this turn.
export default class DarlingDearBelovedWife extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '16_JAF',
            internalName: 'darling dear_beloved wife',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HOW SWEET] When you play this character, chosen character gets +2 <LORE> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 0,
                        willpower: 0,
                        lore: 2,
                        moveCost: 0,
                        singerValue: 0
                    })
                })
            }
        });
    }
}


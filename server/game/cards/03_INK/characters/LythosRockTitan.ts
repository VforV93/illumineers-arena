import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Resist +2 (Damage dealt to this character is reduced by 2.) STONE SKIN — Chosen character gains Resist +2 this turn.
// flavor_text: Crush Zeus!

export default class LythosRockTitan extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '180_INK',
            internalName: 'lythos_rock titan',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[STONE SKIN] <EXERT> — Chosen character gains Resist +2 this turn.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
                })),
            },
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityType, CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Your Pirate characters gain " — Banish chosen damaged character" this turn.
export default class WalkThePlank extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '118_JAF',
            internalName: 'walk the plank!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your Pirate characters gain "<EXERT> — Banish chosen damaged character" this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters({
                    condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate),
                }),
                effect: AbilityHelper.ongoingEffects.gainAbility({
                    type: AbilityType.Effect,
                    title: '<EXERT> — Banish chosen damaged character.',
                    cost: AbilityHelper.costs.exhaustSelf(),
                    targetResolver: {
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: WildcardRelativePlayer.Any,
                        cardCondition: (card) => card.isCharacter() && card.damage > 0,
                        immediateEffect: AbilityHelper.immediateEffects.defeat(),
                    },
                }),
            })),
        });
    }
}

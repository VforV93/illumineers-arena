import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: WORTHY WEAPON , one of your characters — Ready chosen character. They can't quest for the rest of this turn.
export default class TheSwordOfShanYu extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '152_JAF',
            internalName: 'the sword of shan-yu',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[WORTHY WEAPON] <EXERT>, <EXERT> one of your characters — Ready chosen character. They can\'t quest for the rest of this turn.',
            cannotTargetFirst: true,
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.exertFriendlyCharacter()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.ready(),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.Quest,
                        }),
                    }))]),
            },
        });
    }
}

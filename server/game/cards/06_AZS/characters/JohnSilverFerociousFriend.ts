import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JohnSilverFerociousFriend extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '109_AZS',
            internalName: 'john silver_ferocious friend',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[CHART YOUR OWN COURSE] Whenever this character quests, you may deal 1 damage to another chosen character of yours. If you do, ready that character. They can\'t quest for the rest of this turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Ready that character. They can\'t quest for the rest of this turn.',
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.ready({ target: ifYouDoContext.target }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: ifYouDoContext.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    }),
                ]),
            }),
        });
    }
}

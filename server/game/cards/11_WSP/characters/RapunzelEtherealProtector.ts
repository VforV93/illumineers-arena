import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RapunzelEtherealProtector extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '171_WSP',
            internalName: 'rapunzel_ethereal protector'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[CLONK!] Whenever this character quests, if there\'s a card under her, chosen opposing character can\'t challenge until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.hasCardUnder(),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
                    })
                }),
                onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            })
        });
    }
}

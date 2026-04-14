import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MamaOdieSolitarySage extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '57_AZS',
            internalName: 'mama odie_solitary sage',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[GOT TO DO EVERYTHING AROUND HERE] Whenever you play a song, you may move up to 2 damage counters from chosen character to chosen opposing character.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() && event.player === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 2,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class KingCandyRoyalRacer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '20_ARI',
            internalName: 'king candy_royal racer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SWEET REVENGE] Whenever one of your other Racer characters is banished, each opponent chooses and banishes one of their characters.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card?.owner === context.source.owner &&
                    event.card !== context.source &&
                    event.card?.isCharacter() &&
                    event.card?.hasSomeSubtype(Subtype.Racer)
            },
            targetResolver: {
                controller: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                choosingPlayer: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}

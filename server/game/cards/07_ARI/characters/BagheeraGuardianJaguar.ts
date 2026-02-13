import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class BagheeraGuardianJaguar extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '198_ARI',
            internalName: 'bagheera_guardian jaguar',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[YOU\'VE GOT TO BE BRAVE] During an opponent\'s turn, when this character is banished, deal 2 damage to each opposing character.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent
            },
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                amount: 2,
                target: context.source.owner.opponent.getPlayCharacters({ arena: ZoneName.Character })
            }))
        });
    }
}
